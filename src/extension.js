/**
 * @param {import('vscode').ExtensionContext} context
 */
function activate(context) {
  const vscode = require("vscode");
  const { parse, ParseError } = require("./parser");
  const { formatFormula } = require("./formatter");
  const { getCompletionItems } = require("./completionProvider");

  context.subscriptions.push(
    vscode.languages.registerDocumentFormattingEditProvider("baserow-formula", {
      provideDocumentFormattingEdits(document) {
        const text = document.getText();
        if (!text.trim()) {
          return [];
        }
        try {
          const ast = parse(text);
          const out = formatFormula(ast);
          const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(text.length)
          );
          return [vscode.TextEdit.replace(fullRange, out)];
        } catch (e) {
          if (e instanceof ParseError) {
            vscode.window.showWarningMessage(`Baserow formula: ${e.message}`);
          }
          return [];
        }
      },
    })
  );

  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(
      "baserow-formula",
      {
        provideCompletionItems(document, position, token, context) {
          return getCompletionItems(document, position, context);
        },
      },
      "(",
      "'",
      '"',
      ",",
      " "
    )
  );
}

function deactivate() {}

module.exports = {
  activate,
  deactivate,
};
