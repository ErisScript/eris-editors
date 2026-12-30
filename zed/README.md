# ErisScript for Zed

Official [ErisScript](https://github.com/ErisScript/erisscript) language support for Zed:

- Syntax highlighting, brackets, indents, and outline powered by `tree-sitter-typescript` (TSX grammar for zero-VDOM JSX)
- Full LSP integration via `eris lsp` (written in ErisScript!)
- Uses `eris` from `PATH` when available, or automatically downloads the matching release binary from [`ErisScript/erisscript`](https://github.com/ErisScript/erisscript/releases)

## Configuration

Override the compiler binary or arguments in Zed `settings.json`:

```json
{
  "lsp": {
    "eris-lsp": {
      "binary": {
        "path": "/path/to/eris",
        "arguments": ["lsp"]
      }
    }
  }
}
```
