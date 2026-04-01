const { test } = require("node:test");
const assert = require("assert");
const { parse } = require("../src/parser");
const { formatFormula } = require("../src/formatter");

test("format preserves meaning", () => {
  const ast = parse("1+2*3");
  const out = formatFormula(ast);
  assert.strictEqual(out, "1 + 2 * 3");
});

test("format multiline long call", () => {
  const src =
    "concat('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'b', 'c')";
  const ast = parse(src);
  const out = formatFormula(ast);
  assert.ok(out.includes("\n"));
  assert.ok(out.includes("  "));
});

test("format lookup", () => {
  const ast = parse("lookup('a','b')");
  const out = formatFormula(ast);
  assert.strictEqual(out, "lookup('a', 'b')");
});
