import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";

const MAX_PER_ITEM = 10;

const sameLine = (item, productId, size) =>
  item.product.toString() === String(productId) && (item.size || "") === (size || "");

// Returns the cart in one fixed shape: { cart: { items }, cartTotalPrice, itemCount }.
// The total is worked out on the server. Items whose product was deleted are dropped.
export async function getCartView(userId) {
  const cart = await Cart.findOne({ owner: userId }).populate({
    path: "items.product",
    select: "name price productImage stock sizes",
  });

  if (!cart) return { cart: { items: [] }, cartTotalPrice: 0, itemCount: 0 };

  const items = cart.items.filter((item) => item.product);
  if (items.length !== cart.items.length) {
    cart.items = items;
    await cart.save();
  }

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { cart: { _id: cart._id, items }, cartTotalPrice: Math.round(total * 100) / 100, itemCount };
}

const getUserCart = asyncHandler(async (req, res) => {
  const cart = await getCartView(req.user._id);
  return res.status(200).json(new ApiResponse(200, cart, "Cart fetched successfully"));
});

const addItemToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body; // quantity is already a whole number (see validator)

  const product = await Product.findById(productId).select("stock sizes");
  if (!product) throw new ApiError(404, "Product not found");

  const size = req.body.size || product.sizes?.[0] || "";
  if (product.sizes?.length && !product.sizes.includes(size)) {
    throw new ApiError(400, `Size ${size} is not available for this product`);
  }

  let cart = await Cart.findOne({ owner: req.user._id });
  if (!cart) cart = new Cart({ owner: req.user._id, items: [] });

  const existing = cart.items.find((item) => sameLine(item, productId, size));
  const newQuantity = (existing?.quantity || 0) + quantity;

  if (newQuantity > MAX_PER_ITEM) throw new ApiError(400, `You can add at most ${MAX_PER_ITEM} of one item`);
  if (newQuantity > product.stock) throw new ApiError(400, `Only ${product.stock} left in stock`);

  if (existing) existing.quantity = newQuantity;
  else cart.items.push({ product: productId, size, quantity });

  await cart.save();

  return res.status(200).json(new ApiResponse(200, await getCartView(req.user._id), "Item added to cart"));
});

const updateCartItemQuantity = asyncHandler(async (req, res) => {
  const { productId, size = "", quantity } = req.body;

  const cart = await Cart.findOne({ owner: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");

  const item = cart.items.find((line) => sameLine(line, productId, size));
  if (!item) throw new ApiError(404, "Product not in cart");

  const product = await Product.findById(productId).select("stock");
  if (!product) throw new ApiError(404, "Product not found");
  if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} left in stock`);

  item.quantity = quantity;
  await cart.save();

  return res.status(200).json(new ApiResponse(200, await getCartView(req.user._id), "Cart item quantity updated"));
});

// DELETE /cart/item/:productId?size=M   (no size = remove every size of that product)
const removeItemFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const size = req.query.size;

  const cart = await Cart.findOne({ owner: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found");

  cart.items = cart.items.filter((item) =>
    size === undefined ? item.product.toString() !== productId : !sameLine(item, productId, size)
  );
  await cart.save();

  return res.status(200).json(new ApiResponse(200, await getCartView(req.user._id), "Item removed from cart"));
});

export { getUserCart, addItemToCart, updateCartItemQuantity, removeItemFromCart };
