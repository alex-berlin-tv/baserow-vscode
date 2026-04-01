const { test } = require("node:test");
const assert = require("assert");
const { parse, tokenize, ParseError } = require("../src/parser");

test("tokenize number and op", () => {
  const t = tokenize("1 + 2");
  const types = t.map((x) => x.type).filter((x) => x !== "EOF");
  assert.deepStrictEqual(types, ["NUMBER", "OP", "NUMBER"]);
});

test("parse simple binary", () => {
  const ast = parse("1 + 2");
  assert.strictEqual(ast.type, "BinaryExpr");
  assert.strictEqual(ast.op, "+");
  assert.strictEqual(ast.left.type, "NumberLiteral");
  assert.strictEqual(ast.right.type, "NumberLiteral");
});

test("parse precedence", () => {
  const ast = parse("1 + 2 * 3");
  assert.strictEqual(ast.type, "BinaryExpr");
  assert.strictEqual(ast.op, "+");
  assert.strictEqual(ast.right.type, "BinaryExpr");
  assert.strictEqual(ast.right.op, "*");
});

test("parse function call", () => {
  const ast = parse("concat('a', 'b')");
  assert.strictEqual(ast.type, "FunctionCall");
  assert.strictEqual(ast.name, "concat");
  assert.strictEqual(ast.args.length, 2);
});

test("parse field()", () => {
  const ast = parse("field('Name')");
  assert.strictEqual(ast.type, "FunctionCall");
  assert.strictEqual(ast.name, "field");
});

test("parse lookup()", () => {
  const ast = parse("lookup('L', 'T')");
  assert.strictEqual(ast.type, "LookupCall");
});

test("parse comments", () => {
  const ast = parse("1 // comment\n+ 2");
  assert.strictEqual(ast.type, "BinaryExpr");
});

test("empty throws", () => {
  assert.throws(() => parse("   "), ParseError);
});
