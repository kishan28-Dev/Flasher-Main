import { test } from "node:test";
import assert from "node:assert/strict";
import { colorScore, rankByColors, fallbackLook } from "../src/services/recommend.js";

test("a colour name with two words matches a one-word product colour", () => {
  assert.equal(colorScore(["olive"], [{ name: "Olive Green" }]), 1);
  assert.equal(colorScore(["red"], [{ name: "Navy" }]), 0);
});

test("rankByColors keeps only matching products and respects gender", () => {
  const products = [
    { name: "a", colors: ["black"], gender: "Men" },
    { name: "b", colors: ["black", "white"], gender: "Unisex" },
    { name: "c", colors: ["pink"], gender: "Women" },
  ];
  const ranked = rankByColors(products, [{ name: "black" }, { name: "white" }], { gender: "Women" });
  assert.deepEqual(ranked.map((p) => p.name), ["b"]);
});

test("fallbackLook never suggests the same type twice or the main product's type", () => {
  const main = { type: "Top", gender: "Men", category: "c1" };
  const candidates = [
    { name: "tee", type: "Top", gender: "Men", category: "c1" },
    { name: "jeans", type: "Bottom", gender: "Unisex", category: "c1" },
    { name: "cargo", type: "Bottom", gender: "Men", category: "c2" },
    { name: "shoes", type: "Footwear", gender: "Men", category: "c2" },
    { name: "gown", type: "Dress", gender: "Women", category: "c1" },
  ];
  const picked = fallbackLook(main, candidates).map((entry) => entry.product.name);
  assert.deepEqual(picked, ["jeans", "shoes"]);
});
