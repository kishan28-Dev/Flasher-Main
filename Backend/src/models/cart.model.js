import mongoose, { Schema } from "mongoose";

const cartItemSchema = new Schema({
  product: {
    type: Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  size: {
    type: String,
    default: "M",
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    max: 10,
    default: 1,
  },
});

const cartSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // Each user has only one cart
    },
    items: [cartItemSchema],
    // Set while an order is being placed, so a double click cannot place two orders.
    checkoutLockedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Cart = mongoose.model("Cart", cartSchema);
