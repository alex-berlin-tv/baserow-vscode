/**
 * Tokenizer + Pratt parser for Baserow formulas (subset aligned with BaserowFormula.g4).
 * @module parser
 */

const PRECEDENCE = {
  "||": 1,
  "&&": 2,
  "=": 3,
  "==": 3,
  "!=": 3,
  ">": 4,
  "<": 4,
  ">=": 4,
  "<=": 4,
  "+": 5,
  "-": 5,
  "*": 6,
  "/": 6,
};

const BINARY_OPS = new Set(Object.keys(PRECEDENCE));

/**
 * @param {string} input
 * @returns {Array<{type: string, value?: string|number, start: number, end: number}>}
 */
function tokenize(input) {
  const tokens = [];
  let i = 0;
  const n = input.length;

  const peek = (o = 0) => (i + o < n ? input[i + o] : "");
  const start = () => i;

  while (i < n) {
    const c = peek();
    if (c === " " || c === "\t" || c === "\r" || c === "\n") {
      i++;
      continue;
    }

    // Line comment
    if (c === "/" && peek(1) === "/") {
      const s = start();
      i += 2;
      while (i < n && peek() !== "\n" && peek() !== "\r") i++;
      tokens.push({ type: "COMMENT", value: input.slice(s, i), start: s, end: i });
      continue;
    }

    // Block comment
    if (c === "/" && peek(1) === "*") {
      const s = start();
      i += 2;
      while (i < n - 1 && !(peek() === "*" && peek(1) === "/")) i++;
      if (i < n - 1) i += 2;
      tokens.push({ type: "COMMENT", value: input.slice(s, i), start: s, end: i });
      continue;
    }

    // String
    if (c === '"' || c === "'") {
      const s = start();
      const quote = c;
      i++;
      let buf = "";
      while (i < n) {
        const ch = peek();
        if (ch === "\\") {
          i++;
          buf += peek();
          i++;
          continue;
        }
        if (ch === quote) {
          i++;
          break;
        }
        buf += ch;
        i++;
      }
      tokens.push({
        type: "STRING",
        value: buf,
        quote,
        start: s,
        end: i,
      });
      continue;
    }

    // Number (optional leading minus if followed by digit)
    if (
      (c >= "0" && c <= "9") ||
      (c === "-" && peek(1) >= "0" && peek(1) <= "9")
    ) {
      const s = start();
      if (c === "-") i++;
      while (i < n && peek() >= "0" && peek() <= "9") i++;
      if (peek() === "." && peek(1) >= "0" && peek(1) <= "9") {
        i++;
        while (i < n && peek() >= "0" && peek() <= "9") i++;
      }
      if (peek() === "e" || peek() === "E") {
        i++;
        if (peek() === "+" || peek() === "-") i++;
        while (i < n && peek() >= "0" && peek() <= "9") i++;
      }
      const raw = input.slice(s, i);
      tokens.push({
        type: "NUMBER",
        value: parseFloat(raw),
        raw,
        start: s,
        end: i,
      });
      continue;
    }

    // Operators (longest first)
    const two = c + peek(1);
    if (
      two === "!=" ||
      two === "&&" ||
      two === "||" ||
      two === "<=" ||
      two === ">=" ||
      two === "=="
    ) {
      const s = start();
      i += 2;
      tokens.push({ type: "OP", value: two, start: s, end: i });
      continue;
    }

    if ("+-*/=<>".includes(c)) {
      const s = start();
      const op = c;
      i++;
      tokens.push({ type: "OP", value: op, start: s, end: i });
      continue;
    }

    // Punctuation
    if (c === "(" || c === ")" || c === ",") {
      const s = start();
      i++;
      tokens.push({ type: c, start: s, end: i });
      continue;
    }

    // Identifier / keyword
    if (isIdStart(c)) {
      const s = start();
      i++;
      while (i < n && isIdPart(peek())) i++;
      const raw = input.slice(s, i);
      const lower = raw.toLowerCase();
      let type = "IDENT";
      if (lower === "true" || lower === "false") type = "BOOL";
      else if (lower === "field") type = "FIELD";
      else if (lower === "lookup") type = "LOOKUP";
      else if (lower === "field_by_id") type = "FIELDBYID";
      tokens.push({ type, value: raw, lower, start: s, end: i });
      continue;
    }

    throw new ParseError(`Unexpected character '${c}' at ${i}`, i);
  }

  tokens.push({ type: "EOF", start: n, end: n });
  return tokens;
}

function isIdStart(c) {
  if (!c) return false;
  const code = c.charCodeAt(0);
  return (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    c === "_" ||
    code >= 0xa1
  );
}

function isIdPart(c) {
  if (!c) return false;
  const code = c.charCodeAt(0);
  return (
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    c === "_" ||
    code >= 0xa1
  );
}

class ParseError extends Error {
  /**
   * @param {string} message
   * @param {number} [offset]
   */
  constructor(message, offset) {
    super(message);
    this.name = "ParseError";
    this.offset = offset;
  }
}

/**
 * @param {ReturnType<typeof tokenize>} tokens
 */
function parseTokens(tokens) {
  let pos = 0;

  const cur = () => tokens[pos];
  const eof = () => cur().type === "EOF";

  function skipComments() {
    while (cur().type === "COMMENT") pos++;
  }

  function expect(type) {
    skipComments();
    const t = cur();
    if (t.type !== type) {
      throw new ParseError(`Expected ${type}, got ${t.type}`, t.start);
    }
    pos++;
    return t;
  }

  function match(type) {
    skipComments();
    if (cur().type === type) {
      pos++;
      return true;
    }
    return false;
  }

  function parseExpr(minPrec) {
    skipComments();
    let left = parsePrimary();

    while (!eof()) {
      skipComments();
      const t = cur();
      if (t.type !== "OP" || !BINARY_OPS.has(t.value)) break;
      const prec = PRECEDENCE[/** @type {string} */ (t.value)];
      if (prec < minPrec) break;
      pos++;
      const op = /** @type {string} */ (t.value);
      const right = parseExpr(prec + 1);
      left = {
        type: "BinaryExpr",
        op,
        left,
        right,
      };
    }
    return left;
  }

  function parseArgList() {
    const args = [];
    skipComments();
    if (cur().type === ")") return args;
    while (true) {
      args.push(parseExpr(0));
      skipComments();
      if (match(",")) continue;
      break;
    }
    return args;
  }

  function parsePrimary() {
    skipComments();
    const t = cur();

    if (t.type === "COMMENT") {
      pos++;
      return parsePrimary();
    }

    if (t.type === "NUMBER") {
      pos++;
      return { type: "NumberLiteral", value: t.value, raw: t.raw };
    }

    if (t.type === "STRING") {
      pos++;
      return { type: "StringLiteral", value: t.value, quote: t.quote };
    }

    if (t.type === "BOOL") {
      pos++;
      return { type: "BooleanLiteral", value: t.lower === "true" };
    }

    if (t.type === "(") {
      pos++;
      const inner = parseExpr(0);
      expect(")");
      return { type: "ParenExpr", expr: inner };
    }

    if (t.type === "FIELD") {
      pos++;
      expect("(");
      const ref = cur();
      if (ref.type !== "STRING") {
        throw new ParseError("field() expects a string literal", ref.start);
      }
      pos++;
      expect(")");
      return {
        type: "FunctionCall",
        name: "field",
        args: [{ type: "StringLiteral", value: ref.value, quote: ref.quote }],
      };
    }

    if (t.type === "LOOKUP") {
      pos++;
      expect("(");
      const a = parseExpr(0);
      expect(",");
      const b = parseExpr(0);
      expect(")");
      return { type: "LookupCall", left: a, right: b };
    }

    if (t.type === "FIELDBYID") {
      pos++;
      expect("(");
      const num = cur();
      if (num.type !== "NUMBER") {
        throw new ParseError("field_by_id() expects a number", num.start);
      }
      pos++;
      expect(")");
      return { type: "FieldByIdCall", id: num.value };
    }

    if (t.type === "IDENT") {
      const name = t.lower;
      pos++;
      expect("(");
      const args = parseArgList();
      expect(")");
      return { type: "FunctionCall", name, args };
    }

    throw new ParseError(`Unexpected token ${t.type}`, t.start);
  }

  skipComments();
  if (cur().type === "EOF") {
    throw new ParseError("Empty formula", 0);
  }

  const expr = parseExpr(0);
  skipComments();
  if (cur().type !== "EOF") {
    const t = cur();
    throw new ParseError("Unexpected trailing input", t.start);
  }
  return expr;
}

/**
 * Parse a Baserow formula string into an AST.
 * @param {string} input
 * @returns {object}
 */
function parse(input) {
  const tokens = tokenize(input);
  return parseTokens(tokens);
}

module.exports = {
  tokenize,
  parse,
  ParseError,
  PRECEDENCE,
};
