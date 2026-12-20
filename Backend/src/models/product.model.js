import mongoose, { Schema } from "mongoose";

export const GENDERS = ["Men", "Women", "Kids", "Unisex"];
// Clothing sizes, plus UK shoe sizes for footwear.
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "Free Size", "6", "7", "8", "9", "10", "11"];

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      index: true,
    },
    description: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    // Price in Indian Rupees
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    productImage: {
      public_id: { type: String, required: true },
      url: { type: String, required: true },
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    gender: {
      type: String,
      enum: GENDERS,
      default: "Unisex",
    },
    // e.g. "Top", "Bottom", "Outerwear", "Dress", "Footwear", "Accessory".
    // Used by "Complete the look" so it does not suggest a second shirt for a shirt.
    type: {
      type: String,
      trim: true,
      default: "Top",
    },
    colors: [{ type: String, trim: true, lowercase: true }],
    sizes: {
      type: [{ type: String, enum: SIZES }],
      default: ["S", "M", "L", "XL"],
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    trending: {
      type: Boolean,
      default: false,
    },
    // Filled in by the review controller.
    ratings: {
      type: Number,
      default: 0,
    },
    numOfReviews: {
      type: Number,
      default: 0,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
