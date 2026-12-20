import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSearchQuery } from "../src/services/searchParser.js";

const categories = [
  { name: "Old Money", slug: "old-money" },
  { name: "Streetwear", slug: "streetwear" },
  { name: "Ethnic", slug: "ethnic" },
  { name: "Formals", slug: "formals" },
];

test("reads gender, colour, category and max price", () => {
  const result = parseSearchQuery("black streetwear jacket for men under 3000", categories);
  assert.equal(result.gender, "Men");
  assert.deepEqual(result.colors, ["black"]);
  assert.equal(result.category, "streetwear");
  assert.equal(result.maxPrice, 3000);
  assert.ok(result.keywords.includes("jacket"));
});

test("understands 3k and Hinglish price words", () => {
  assert.equal(parseSearchQuery("kurta 3k ke andar", categories).maxPrice, 3000);
  assert.equal(parseSearchQuery("shirt under 2,500", categories).maxPrice, 2500);
});

test("reads a price range", () => {
  const result = parseSearchQuery("saree between 2000 and 8000", categories);
  assert.equal(result.minPrice, 2000);
  assert.equal(result.maxPrice, 8000);
});

test("matches a two-word category name", () => {
  assert.equal(parseSearchQuery("old money sweater for women", categories).category, "old-money");
});

test("women words are not read as men", () => {
  assert.equal(parseSearchQuery("dress for women", categories).gender, "Women");
});

test("empty input does not crash", () => {
  const result = parseSearchQuery("", categories);
  assert.deepEqual(result.keywords, []);
  assert.equal(result.gender, null);
});
