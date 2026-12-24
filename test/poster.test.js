import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { wrapText, validateConfig, parseConfig, posterFilename, CONFIG_FIELDS, THEMES, TEMPLATES } from "../src/poster.js";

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
test("validateConfig rejects unknown template and theme", () => {
  const errors = validateConfig({ title: "x", template: "nope", theme: "nope" });
  assert.ok(errors.some((e) => e.includes("unknown template")));
  assert.ok(errors.some((e) => e.includes("unknown theme")));
});
test("validateConfig does not throw on malformed config", () => {
  for (const cfg of [null, undefined, "x", 42, [], { title: 123 }, { title: "   " }]) {
    assert.ok(validateConfig(cfg).length > 0, `expected errors for ${JSON.stringify(cfg)}`);
  }
});
test("wrapText keeps a character wider than maxWidth", () => {
  assert.deepEqual(wrapText("ab", 5, measure), ["a", "b"]);
});
test("validateConfig rejects inherited property names as theme", () => {
  for (const theme of ["toString", "constructor", "hasOwnProperty"]) {
    const errors = validateConfig({ title: "x", theme });
    assert.ok(errors.some((e) => e.includes("unknown theme")), `theme ${theme} should be rejected`);
  }
});
test("validateConfig rejects non-string optional text fields", () => {
  const errors = validateConfig({ title: "x", subtitle: 42, highlights: ["a"], speaker: null });
  assert.ok(errors.some((e) => e.includes("subtitle must be a string")));
  assert.ok(errors.some((e) => e.includes("highlights must be a string")));
  assert.ok(!errors.some((e) => e.includes("speaker")), "null optional field is allowed");
});
test("example config is valid", () => {
  const cfg = JSON.parse(readFileSync(new URL("../examples/ai-training.json", import.meta.url), "utf8"));
  assert.deepEqual(validateConfig(cfg), []);
});
test("parseConfig rejects invalid JSON and invalid config", () => {
  assert.equal(parseConfig("{not json").config, null);
  assert.ok(parseConfig("{not json").errors.length > 0);
  assert.equal(parseConfig(JSON.stringify({ subtitle: "no title" })).config, null);
  assert.equal(parseConfig(JSON.stringify({ title: "x", theme: "toString" })).config, null);
});
test("parseConfig normalizes partial config and drops unknown keys", () => {
  const { config, errors } = parseConfig(JSON.stringify({ title: "x", bogus: 1 }));
  assert.deepEqual(errors, []);
  assert.equal(config.title, "x");
  assert.equal(config.subtitle, "");
  assert.equal(config.template, "classic");
  assert.equal(config.theme, "ink");
  assert.ok(!("bogus" in config));
});

test("posterFilename strips filename-illegal characters", () => {
  assert.equal(posterFilename("AI/培训: 入门?"), "AI 培训 入门.png");
  assert.equal(posterFilename("  ..标题..  "), "标题.png");
});
test("posterFilename falls back and caps length", () => {
  assert.equal(posterFilename(""), "poster.png");
  assert.equal(posterFilename("///"), "poster.png");
  assert.equal(posterFilename("x".repeat(200)), `${"x".repeat(80)}.png`);
});

test("posterFilename avoids Windows reserved device names", () => {
  assert.equal(posterFilename("CON"), "CON_.png");
  assert.equal(posterFilename("com1"), "com1_.png");
  assert.equal(posterFilename("NUL.txt"), "NUL_.txt.png");
  assert.equal(posterFilename("CONSOLE 入门"), "CONSOLE 入门.png");
});
test("posterFilename truncation does not split emoji", () => {
  const name = posterFilename("x".repeat(79) + "😀abc");
  assert.equal(name, `${"x".repeat(79)}😀.png`);
  assert.equal(posterFilename("x".repeat(79) + ".abc"), `${"x".repeat(79)}.png`);
});

test("every config field has a form element in index.html", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const field of CONFIG_FIELDS) {
    assert.ok(html.includes(`id="${field}"`), `index.html is missing #${field}; its value would be lost on read/import`);
  }
});
