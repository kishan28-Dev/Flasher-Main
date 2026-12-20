import { test } from "node:test";
import assert from "node:assert/strict";
import { extractJson } from "../src/services/ai.service.js";

test("reads JSON wrapped in code fences", () => {
  assert.deepEqual(extractJson('```json\n{"a": 1}\n```'), { a: 1 });
});

test("reads JSON with text around it", () => {
  assert.deepEqual(extractJson('Sure! {"picks": []} Hope it helps'), { picks: [] });
});

test("throws on a reply with no JSON", () => {
  assert.throws(() => extractJson("no json here"));
});
