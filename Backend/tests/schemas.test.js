import { test } from "node:test";
import assert from "node:assert/strict";
import {
  registerSchema,
  loginSchema,
  addToCartSchema,
  createProductSchema,
  createOrderSchema,
  reviewSchema,
} from "../src/validators/schemas.js";
import { shippingFor } from "../src/controllers/order.controller.js";

const id = "64b7f0f0f0f0f0f0f0f0f0f0";

test("register rejects missing fields instead of crashing", () => {
  assert.equal(registerSchema.safeParse({ email: "a@b.com" }).success, false);
  assert.equal(registerSchema.safeParse({ fullName: "Kishan", username: "kishan_1", email: "K@B.com", password: "secret1" }).data.email, "k@b.com");
});

test("login needs a password and an email or username", () => {
  assert.equal(loginSchema.safeParse({ password: "x" }).success, false);
  assert.equal(loginSchema.safeParse({ identifier: "kishan", password: "x" }).success, true);
});

test("cart quantity sent as a string becomes a number (no '1'+'2'='12' bug)", () => {
  const parsed = addToCartSchema.parse({ productId: id, quantity: "2" });
  assert.equal(parsed.quantity, 2);
  assert.equal(addToCartSchema.safeParse({ productId: id, quantity: "-3" }).success, false);
  assert.equal(addToCartSchema.safeParse({ productId: "not-an-id" }).success, false);
});

test("product form fields from a multipart upload are converted", () => {
  const parsed = createProductSchema.parse({
    name: "Tee",
    description: "A nice tee",
    price: "1499",
    stock: "10",
    category: id,
    colors: "Black, White",
    sizes: '["S","M"]',
    trending: "true",
  });
  assert.equal(parsed.price, 1499);
  assert.equal(parsed.trending, true);
  assert.deepEqual(parsed.colors, ["Black", "White"]);
  assert.deepEqual(parsed.sizes, ["S", "M"]);
});

test("order address needs a valid phone and pincode", () => {
  const info = { fullName: "Kishan", phone: "9876543210", address: "12 MG Road", city: "Mathura", state: "UP", pinCode: "281001" };
  const parsed = createOrderSchema.parse({ shippingInfo: info });
  assert.equal(parsed.shippingInfo.country, "India");
  assert.equal(createOrderSchema.safeParse({ shippingInfo: { ...info, phone: "12345" } }).success, false);
  assert.equal(createOrderSchema.safeParse({ shippingInfo: { ...info, pinCode: "abc" } }).success, false);
  assert.equal(createOrderSchema.safeParse({ shippingInfo: { ...info, pinCode: 281001 } }).success, true);
});

test("review rating must be 1 to 5", () => {
  assert.equal(reviewSchema.safeParse({ productId: id, rating: 6 }).success, false);
  assert.equal(reviewSchema.safeParse({ productId: id, rating: "4" }).data.rating, 4);
});

test("shipping is free from 999 rupees", () => {
  assert.equal(shippingFor(998), 99);
  assert.equal(shippingFor(999), 0);
});
