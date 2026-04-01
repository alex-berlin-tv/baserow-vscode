# Baserow Formula (VS Code)

**⚠️ Warning: This code was generated entirely by an LLM. Use it at your own risk.**

Syntax highlighting, formatting, and autocompletion for [Baserow](https://baserow.io) formula fields.

## Features

- **Syntax highlighting** for `.brf` files (Baserow Formula)
- **Format document** — pretty-prints formulas with 2-space indentation
- **Completions** — built-in functions, `field()`, `lookup()`, and boolean literals

## Usage

1. Open or create a file with the `.brf` extension.
2. Write Baserow formulas (same expression language as in the Baserow UI).
3. Use **Format Document** (`Shift+Alt+F` / `Format Document`) to format.
4. Trigger suggestions while typing (`Ctrl+Space`).

## Formula language

See the [Baserow formula technical guide](https://baserow.io/docs/technical/formula-technical-guide) and the grammar in the [Baserow repository](https://github.com/baserow/baserow/tree/develop/formula).

## Development

```bash
npm install
npm test
```

Open this folder in VS Code and press **F5** to run the extension in a new Extension Development Host.

Package with [vsce](https://github.com/microsoft/vscode-vsce): `npx @vscode/vsce package`
