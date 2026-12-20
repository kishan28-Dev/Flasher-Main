import { z } from "zod";
import mongoose from "mongoose";
import { GENDERS, SIZES } from "../models/product.model.js";
import { ORDER_STATUSES } from "../models/order.model.js";

const objectId = z
  .string()
  .refine((value) => mongoose.isValidObjectId(value), { message: "Invalid id" });

// Form uploads (multipart) send every value as a string, so numbers and
// booleans are converted here.
const numberField = z.coerce.number();
const booleanField = z.preprocess((value) => {
  if (value === "true" || value === "1") return true;
  if (value === "false" || value === "0" || value === "") return false;
  return value;
}, z.boolean());

// Arrays can arrive as a real array, a JSON string, or "red, blue".
const listField = z.preprocess((value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return value;
    }
  }
  return trimmed.split(",");
}, z.array(z.string().trim().min(1).max(40)).max(20));

// ---------- Users ----------

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is too short").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_.]{3,30}$/, "Username: 3-30 letters, numbers, _ or ."),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const loginSchema = z
  .object({
    identifier: z.string().trim().toLowerCase().min(1).optional(),
    email: z.string().trim().toLowerCase().optional(),
    username: z.string().trim().toLowerCase().optional(),
    password: z.string().min(1, "Password is required"),
  })
  .refine((data) => data.identifier || data.email || data.username, {
    message: "Email or username is required",
  });

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Old password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters").max(100),
});

export const updateAccountSchema = z
  .object({
    fullName: z.string().trim().min(2).max(60).optional(),
    email: z.string().trim().toLowerCase().email("Enter a valid email").optional(),
  })
  .refine((data) => data.fullName || data.email, {
    message: "At least one field (fullName or email) is required",
  });

// ---------- Categories ----------

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(40),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{2,40}$/, "Slug: lowercase letters, numbers and -"),
});

// ---------- Products ----------

const productFields = {
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(5).max(2000),
  price: numberField.pipe(z.number().min(0).max(1000000)),
  stock: numberField.pipe(z.number().int().min(0).max(100000)),
  category: objectId,
  gender: z.enum(GENDERS),
  type: z.string().trim().min(2).max(30),
  colors: listField,
  sizes: listField.pipe(z.array(z.enum(SIZES))),
  tags: listField,
  trending: booleanField,
  imageUrl: z.string().trim().url("Image URL must be a full link"),
};

export const createProductSchema = z.object({
  ...productFields,
  gender: productFields.gender.default("Unisex"),
  type: productFields.type.default("Top"),
  colors: productFields.colors.default([]),
  sizes: productFields.sizes.default(["S", "M", "L", "XL"]),
  tags: productFields.tags.default([]),
  trending: productFields.trending.default(false),
  imageUrl: productFields.imageUrl.optional(),
});

export const updateProductSchema = z
  .object(Object.fromEntries(Object.entries(productFields).map(([key, schema]) => [key, schema.optional()])))
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "Send at least one field to update",
  });

// ---------- Cart / wishlist ----------

export const addToCartSchema = z.object({
  productId: objectId,
  quantity: numberField.pipe(z.number().int().min(1).max(10)).default(1),
  size: z.string().trim().max(20).optional(),
});

export const updateCartSchema = z.object({
  productId: objectId,
  size: z.string().trim().max(20).optional(),
  quantity: numberField.pipe(z.number().int().min(1).max(10)),
});

export const wishlistToggleSchema = z.object({ productId: objectId });

// ---------- Orders ----------

export const createOrderSchema = z.object({
  shippingInfo: z.object({
    fullName: z.string().trim().min(2, "Enter your name").max(60),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    address: z.string().trim().min(5, "Enter your full address").max(200),
    city: z.string().trim().min(2).max(60),
    state: z.string().trim().min(2).max(60),
    country: z.string().trim().min(2).max(60).default("India"),
    pinCode: z.coerce.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
  }),
});

export const orderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) });

// ---------- Reviews ----------

export const reviewSchema = z.object({
  productId: objectId,
  rating: numberField.pipe(z.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5")),
  comment: z.string().trim().max(1000).optional().default(""),
});

// ---------- AI ----------

export const aiSearchSchema = z.object({
  query: z.string().trim().min(2, "Type what you are looking for").max(200),
});
