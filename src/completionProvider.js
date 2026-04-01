/**
 * Completion items for Baserow formula language.
 * @module completionProvider
 */

const vscode = require("vscode");

/** @type {Array<{ name: string, snippet: string, doc: string }>} */
const FUNCTIONS = [
  { name: "abs", snippet: "abs($1)", doc: "Absolute value" },
  { name: "add", snippet: "add($1, $2)", doc: "Add two numbers" },
  { name: "and", snippet: "and($1, $2)", doc: "Logical AND" },
  { name: "any", snippet: "any($1)", doc: "True if any element is true" },
  { name: "avg", snippet: "avg($1)", doc: "Average of numeric array" },
  { name: "bc_to_null", snippet: "bc_to_null($1)", doc: "Convert blank to null" },
  { name: "button", snippet: "button($1, $2)", doc: "Render a button (url, label)" },
  { name: "ceil", snippet: "ceil($1)", doc: "Round up" },
  { name: "concat", snippet: "concat($1, $2)", doc: "Concatenate text values" },
  { name: "contains", snippet: "contains($1, $2)", doc: "True if text contains substring" },
  { name: "count", snippet: "count($1)", doc: "Count elements" },
  { name: "date_diff", snippet: "date_diff($1, $2, $3)", doc: "Difference between dates (unit, a, b)" },
  { name: "date_interval", snippet: "date_interval($1)", doc: "Parse a duration interval" },
  { name: "datetime_format", snippet: "datetime_format($1, $2)", doc: "Format a date/time with pattern" },
  { name: "datetime_format_tz", snippet: "datetime_format_tz($1, $2, $3)", doc: "Format a date/time with timezone" },
  { name: "day", snippet: "day($1)", doc: "Day of month" },
  { name: "divide", snippet: "divide($1, $2)", doc: "Divide two numbers" },
  { name: "encode_uri", snippet: "encode_uri($1)", doc: "Encode URI" },
  { name: "encode_uri_component", snippet: "encode_uri_component($1)", doc: "Encode URI component" },
  { name: "error_to_nan", snippet: "error_to_nan($1)", doc: "Convert error to NaN" },
  { name: "error_to_null", snippet: "error_to_null($1)", doc: "Convert error to null" },
  { name: "even", snippet: "even($1)", doc: "Round to nearest even integer" },
  { name: "every", snippet: "every($1)", doc: "True if every element is true" },
  { name: "exp", snippet: "exp($1)", doc: "e^x" },
  { name: "filter", snippet: "filter($1, $2)", doc: "Filter array by condition" },
  { name: "floor", snippet: "floor($1)", doc: "Round down" },
  { name: "get_file_count", snippet: "get_file_count($1)", doc: "Number of files in file field" },
  { name: "get_file_mime_type", snippet: "get_file_mime_type($1)", doc: "MIME type of file" },
  { name: "get_file_size", snippet: "get_file_size($1)", doc: "File size" },
  { name: "get_file_visible_name", snippet: "get_file_visible_name($1)", doc: "Visible file name" },
  { name: "get_image_height", snippet: "get_image_height($1)", doc: "Image height" },
  { name: "get_image_width", snippet: "get_image_width($1)", doc: "Image width" },
  { name: "get_link_label", snippet: "get_link_label($1)", doc: "URL field label" },
  { name: "get_link_url", snippet: "get_link_url($1)", doc: "URL field URL" },
  { name: "get_single_select_value", snippet: "get_single_select_value($1)", doc: "Single select option value" },
  { name: "greatest", snippet: "greatest($1, $2)", doc: "Greater of two values" },
  { name: "has_option", snippet: "has_option($1, $2)", doc: "Multiple select option check" },
  { name: "if", snippet: "if($1, $2, $3)", doc: "Conditional" },
  { name: "index", snippet: "index($1, $2)", doc: "Index in array" },
  { name: "int", snippet: "int($1)", doc: "Truncate to integer" },
  { name: "is_image", snippet: "is_image($1)", doc: "True if file is an image" },
  { name: "is_nan", snippet: "is_nan($1)", doc: "True if NaN" },
  { name: "is_null", snippet: "is_null($1)", doc: "True if null" },
  { name: "isblank", snippet: "isblank($1)", doc: "True if blank" },
  { name: "join", snippet: "join($1, $2)", doc: "Join array with separator" },
  { name: "least", snippet: "least($1, $2)", doc: "Smaller of two values" },
  { name: "left", snippet: "left($1, $2)", doc: "Left substring" },
  { name: "length", snippet: "length($1)", doc: "Text length" },
  { name: "ln", snippet: "ln($1)", doc: "Natural logarithm" },
  { name: "log", snippet: "log($1, $2)", doc: "Logarithm base" },
  { name: "lower", snippet: "lower($1)", doc: "Lowercase" },
  { name: "max", snippet: "max($1)", doc: "Maximum of array" },
  { name: "min", snippet: "min($1)", doc: "Minimum of array" },
  { name: "minus", snippet: "minus($1, $2)", doc: "Subtract two numbers" },
  { name: "mod", snippet: "mod($1, $2)", doc: "Modulo" },
  { name: "month", snippet: "month($1)", doc: "Month number" },
  { name: "multiply", snippet: "multiply($1, $2)", doc: "Multiply two numbers" },
  { name: "multiple_select_count", snippet: "multiple_select_count($1)", doc: "Count selected options" },
  { name: "not", snippet: "not($1)", doc: "Logical NOT" },
  { name: "now", snippet: "now()", doc: "Current date and time" },
  { name: "odd", snippet: "odd($1)", doc: "Round to nearest odd integer" },
  { name: "or", snippet: "or($1, $2)", doc: "Logical OR" },
  { name: "power", snippet: "power($1, $2)", doc: "Power" },
  { name: "regex_replace", snippet: "regex_replace($1, $2, $3)", doc: "Regex replace" },
  { name: "replace", snippet: "replace($1, $2, $3)", doc: "Replace substring" },
  { name: "reverse", snippet: "reverse($1)", doc: "Reverse text" },
  { name: "right", snippet: "right($1, $2)", doc: "Right substring" },
  { name: "round", snippet: "round($1, $2)", doc: "Round to decimal places" },
  { name: "row_id", snippet: "row_id()", doc: "Current row id" },
  { name: "search", snippet: "search($1, $2)", doc: "Search pattern in text" },
  { name: "second", snippet: "second($1)", doc: "Second of time" },
  { name: "sign", snippet: "sign($1)", doc: "Sign of number" },
  { name: "split_part", snippet: "split_part($1, $2, $3)", doc: "Split string and take part" },
  { name: "sqrt", snippet: "sqrt($1)", doc: "Square root" },
  { name: "stddev_pop", snippet: "stddev_pop($1)", doc: "Population standard deviation" },
  { name: "stddev_sample", snippet: "stddev_sample($1)", doc: "Sample standard deviation" },
  { name: "sum", snippet: "sum($1)", doc: "Sum of numeric array" },
  { name: "t", snippet: "t($1)", doc: "Translate text" },
  { name: "todate", snippet: "todate($1, $2)", doc: "Parse date from text" },
  { name: "todate_tz", snippet: "todate_tz($1, $2, $3)", doc: "Parse date with timezone" },
  { name: "today", snippet: "today()", doc: "Current date" },
  { name: "toduration", snippet: "toduration($1)", doc: "Parse duration" },
  { name: "tonumber", snippet: "tonumber($1)", doc: "Parse number from text" },
  { name: "toseconds", snippet: "toseconds($1)", doc: "Duration to seconds" },
  { name: "totext", snippet: "totext($1)", doc: "Convert to text" },
  { name: "tovarchar", snippet: "tovarchar($1)", doc: "Convert to varchar" },
  { name: "tourl", snippet: "tourl($1)", doc: "Convert to URL" },
  { name: "trim", snippet: "trim($1)", doc: "Trim whitespace" },
  { name: "trunc", snippet: "trunc($1)", doc: "Truncate toward zero" },
  { name: "upper", snippet: "upper($1)", doc: "Uppercase" },
  { name: "variance_pop", snippet: "variance_pop($1)", doc: "Population variance" },
  { name: "variance_sample", snippet: "variance_sample($1)", doc: "Sample variance" },
  { name: "when_empty", snippet: "when_empty($1, $2)", doc: "Default when empty" },
  { name: "when_nan", snippet: "when_nan($1, $2)", doc: "Default when NaN" },
  { name: "year", snippet: "year($1)", doc: "Year" },
  { name: "link", snippet: "link($1)", doc: "Create a link" },
  { name: "jsonb_extract_path_text", snippet: "jsonb_extract_path_text($1)", doc: "Extract JSON path as text" },
];

/**
 * @param {vscode.TextDocument} document
 * @param {vscode.Position} position
 * @param {vscode.CompletionContext} context
 * @returns {vscode.CompletionItem[]}
 */
function getCompletionItems(document, position, context) {
  /** @type {vscode.CompletionItem[]} */
  const items = [];

  for (const fn of FUNCTIONS) {
    const item = new vscode.CompletionItem(fn.name, vscode.CompletionItemKind.Function);
    item.insertText = new vscode.SnippetString(fn.snippet);
    item.documentation = new vscode.MarkdownString(fn.doc);
    items.push(item);
  }

  const fieldItem = new vscode.CompletionItem("field", vscode.CompletionItemKind.Function);
  fieldItem.insertText = new vscode.SnippetString("field('${1:field name}')");
  fieldItem.documentation = new vscode.MarkdownString("Reference another field by name");
  fieldItem.sortText = "0_field";
  items.push(fieldItem);

  const lookupItem = new vscode.CompletionItem("lookup", vscode.CompletionItemKind.Function);
  lookupItem.insertText = new vscode.SnippetString("lookup('${1:link field}', '${2:target field}')");
  lookupItem.documentation = new vscode.MarkdownString("Look up values from a linked table");
  lookupItem.sortText = "0_lookup";
  items.push(lookupItem);

  const fieldById = new vscode.CompletionItem("field_by_id", vscode.CompletionItemKind.Function);
  fieldById.insertText = new vscode.SnippetString("field_by_id(${1:0})");
  fieldById.documentation = new vscode.MarkdownString("Deprecated: reference field by numeric id");
  items.push(fieldById);

  for (const lit of ["true", "false"]) {
    const item = new vscode.CompletionItem(lit, vscode.CompletionItemKind.Constant);
    item.insertText = lit;
    item.documentation = new vscode.MarkdownString("Boolean literal");
    items.push(item);
  }

  return items;
}

module.exports = {
  getCompletionItems,
  FUNCTIONS,
};
