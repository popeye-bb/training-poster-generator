import test from "node:test";
import assert from "node:assert/strict";
import { wrapText, validateConfig, THEMES, TEMPLATES } from "../src/poster.js";

const measure = (s) => [...s].length * 10;

test("wrapText wraps by width", () => {
  assert.deepEqual(wrapText("一二三四五", 25, measure), ["一二", "三四", "五"]);
});
test("wrapText respects newlines", () => {
  assert.deepEqual(wrapText("ab\ncd", 100, measure), ["ab", "cd"]);
});
test("wrapText handles empty", () => {
  assert.deepEqual(wrapText("", 100, measure), [""]);
});
test("validateConfig requires title", () => {
  assert.ok(validateConfig({}).length > 0);
  assert.deepEqual(validateConfig({ title: "x", template: "classic", theme: "ink" }), []);
});
test("themes and templates are non-empty", () => {
  assert.ok(Object.keys(THEMES).length >= 4);
  assert.ok(TEMPLATES.length >= 4);
});
