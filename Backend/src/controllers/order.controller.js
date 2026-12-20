import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Order } from "../models/order.model.js";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";
import { getCartView } from "./cart.controller.js";

export const FREE_SHIPPING_FROM = 999; // rupees
export const SHIPPING_FEE = 99;

export function shippingFor(itemsTotal) {
  return itemsTotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
}

// Which status can move to which. Delivered and Cancelled are final.
const NEXT_STATUS = {
  Processing: ["Shipped", "Cancelled"],
  Shipped: ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

async function restock(items) {
  await Promise.all(
    items
      .filter((item) => item.product)
      .map((item) => Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } }))
  );
}

async function createOrderFromCart(userId, shippingInfo) {
  const view = await getCartView(userId);
  const items = view.cart.items;
  if (!items.length) throw new ApiError(400, "Your cart is empty");

  // Take each item out of stock one by one. The "stock >= quantity" check is part of the
  // same database update, so two buyers can never buy the last piece twice.
  // (The old code checked stock first and reduced it later, so stock could go below zero.)
  const reserved = [];
  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product._id, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!updated) {
      await restock(reserved); // give back what we already took
      throw new ApiError(400, `"${item.product.name}" does not have enough stock left. Please update your cart.`);
    }
    reserved.push({ product: item.product._id, quantity: item.quantity });
  }

  const itemsPrice = view.cartTotalPrice;
  const shippingPrice = shippingFor(itemsPrice);

  let order;
  try {
    order = await Order.create({
      owner: userId,
      shippingInfo,
      orderItems: items.map((item) => ({
        name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        image: item.product.productImage?.url || "",
        size: item.size,
        product: item.product._id,
      })),
      itemsPrice,
      shippingPrice,
      totalPrice: itemsPrice + shippingPrice,
      paymentInfo: { method: "COD", status: "Pending" },
    });
  } catch (error) {
    await restock(reserved);
    throw error;
  }

  await Cart.updateOne({ owner: userId }, { $set: { items: [] } });
  return order;
}

const LOCK_MS = 60 * 1000;

// POST /orders/create
const createOrder = asyncHandler(async (req, res) => {
  // Lock the cart. A double click on "Place order" finds the lock and stops,
  // so only one order is created.
  const locked = await Cart.findOneAndUpdate(
    {
      owner: req.user._id,
      $or: [{ checkoutLockedAt: null }, { checkoutLockedAt: { $lt: new Date(Date.now() - LOCK_MS) } }],
    },
    { $set: { checkoutLockedAt: new Date() } }
  );
  if (!locked) {
    const hasCart = await Cart.exists({ owner: req.user._id });
    throw new ApiError(hasCart ? 409 : 400, hasCart ? "Your order is already being placed" : "Your cart is empty");
  }

  try {
    const order = await createOrderFromCart(req.user._id, req.body.shippingInfo);
    return res.status(201).json(new ApiResponse(201, order, "Order placed successfully"));
  } finally {
    await Cart.updateOne({ owner: req.user._id }, { $set: { checkoutLockedAt: null } });
  }
});

// --- Customer ---

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ owner: req.user._id }).sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, orders, "Your orders fetched successfully"));
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  // Users can only see their own orders; admins can see all.
  if (!order || (req.user.role !== "ADMIN" && order.owner.toString() !== req.user._id.toString())) {
    throw new ApiError(404, "Order not found");
  }
  return res.status(200).json(new ApiResponse(200, order, "Order fetched successfully"));
});

// POST /orders/:orderId/cancel  (only before it ships)
const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOneAndUpdate(
    { _id: req.params.orderId, owner: req.user._id, orderStatus: "Processing" },
    { $set: { orderStatus: "Cancelled", "paymentInfo.status": "Cancelled" } },
    { new: true }
  );
  if (!order) throw new ApiError(400, "This order cannot be cancelled (not found or already shipped)");

  await restock(order.orderItems);
  return res.status(200).json(new ApiResponse(200, order, "Order cancelled"));
});

// --- Admin ---

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate("owner", "fullName email").sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, orders, "All orders fetched successfully"));
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const current = await Order.findById(req.params.orderId);
  if (!current) throw new ApiError(404, "Order not found");

  if (!NEXT_STATUS[current.orderStatus]?.includes(status)) {
    throw new ApiError(400, `Cannot change an order from ${current.orderStatus} to ${status}`);
  }

  const update = { orderStatus: status };
  if (status === "Delivered") {
    update.deliveredAt = new Date();
    update["paymentInfo.status"] = "Paid"; // cash collected on delivery
  }
  if (status === "Cancelled") update["paymentInfo.status"] = "Cancelled";

  // The status in the filter makes this safe if two admins click at the same time.
  const order = await Order.findOneAndUpdate(
    { _id: current._id, orderStatus: current.orderStatus },
    { $set: update },
    { new: true }
  );
  if (!order) throw new ApiError(409, "Order was changed by someone else. Refresh and try again.");

  // The old code did not give stock back when an order was cancelled.
  if (status === "Cancelled") await restock(order.orderItems);

  return res.status(200).json(new ApiResponse(200, order, "Order status updated"));
});

export { createOrder, getMyOrders, getOrderById, cancelMyOrder, getAllOrders, updateOrderStatus };
