import mongoose, { Schema } from "mongoose";

export const ORDER_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

const orderSchema = new Schema(
  {
    shippingInfo: {
      fullName: { type: String, trim: true },
      phone: { type: String, trim: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true, default: "India" },
      pinCode: { type: String, required: true },
    },
    // Name, price and image are copied in, so the order stays correct even if
    // the product is edited or deleted later.
    orderItems: {
      type: [
        {
          name: { type: String, required: true },
          quantity: { type: Number, required: true, min: 1 },
          price: { type: Number, required: true }, // price at the time of order
          image: { type: String, required: true },
          size: { type: String },
          product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        },
      ],
      validate: [(items) => items.length > 0, "An order needs at least one item"],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    itemsPrice: { type: Number, default: 0 },
    shippingPrice: { type: Number, default: 0 },
    totalPrice: {
      type: Number,
      required: true,
      default: 0,
    },
    orderStatus: {
      type: String,
      required: true,
      enum: ORDER_STATUSES,
      default: "Processing",
    },
    // No real payment gateway yet: every order is Cash on Delivery.
    paymentInfo: {
      method: { type: String, default: "COD" },
      status: { type: String, required: true, default: "Pending" },
    },
    deliveredAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);
