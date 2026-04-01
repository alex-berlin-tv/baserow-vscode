/**
 * Pretty-print parsed Baserow formula AST (2-space indent, ~80 col wrap).
 * @module formatter
 */

const LINE_WIDTH = 80;
const INDENT = "  ";

/**
 * @param {string} s
 * @param {string} q
 */
function escapeString(s, q) {
  return s
    .replace(/\\/g, "\\\\")
    .replace(new RegExp(q, "g"), "\\" + q);
}

/**
 * @param {object} node
 * @param {number} indentLevel
 * @returns {string}
 */
function format(node, indentLevel = 0) {
  switch (node.type) {
    case "NumberLiteral":
      return node.raw != null ? node.raw : String(node.value);
    case "StringLiteral": {
      const q = node.quote || "'";
      return q + escapeString(node.value, q) + q;
    }
    case "BooleanLiteral":
      return node.value ? "true" : "false";
    case "BinaryExpr": {
      const left = format(node.left, indentLevel);
      const right = format(node.right, indentLevel);
      return `${left} ${node.op} ${right}`;
    }
    case "ParenExpr":
      return `(${format(node.expr, indentLevel)})`;
    case "FunctionCall": {
      const args = node.args.map((a) => format(a, indentLevel + 1));
      return formatCall(node.name, args, indentLevel);
    }
    case "LookupCall": {
      const args = [
        format(node.left, indentLevel + 1),
        format(node.right, indentLevel + 1),
      ];
      return formatCall("lookup", args, indentLevel);
    }
    case "FieldByIdCall":
      return `field_by_id(${Number.isInteger(node.id) ? node.id : Math.floor(node.id)})`;
    default:
      return "";
  }
}

/**
 * @param {string} name
 * @param {string[]} args formatted arg strings
 * @param {number} indentLevel
 */
function formatCall(name, args, indentLevel) {
  const singleLine = `${name}(${args.join(", ")})`;
  if (args.length <= 2 && singleLine.length <= LINE_WIDTH) {
    return singleLine;
  }
  const next = indentLevel + 1;
  const prefix = INDENT.repeat(next);
  const body = args.map((a) => `${prefix}${a}`).join(",\n");
  return `${name}(\n${body}\n${INDENT.repeat(indentLevel)})`;
}

/**
 * @param {object} ast
 * @returns {string}
 */
function formatFormula(ast) {
  return format(ast, 0);
}

module.exports = {
  formatFormula,
  format,
  LINE_WIDTH,
  INDENT,
};
