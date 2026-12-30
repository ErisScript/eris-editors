# ErisScript for Visual Studio Code (and Open VSX)

Official language support, LSP client, snippets, formatter, and test runner for [ErisScript](https://github.com/ErisScript/erisscript) (`.ers`) — powered by an **ErisScript-compiled WebAssembly core** (`wasm/ext_core.wasm`) and **`eris lsp`** (written in ErisScript).

Works in **VS Code**, **Cursor**, **Windsurf**, **VSCodium**, and any VS Code-compatible editor.

## Features

- Syntax highlighting for `.ers` (including `struct`, `unsafe`, `atomic`, `ptr`, `cstr`, `int128`, `uint128`, `std:` / `c:` imports, and zero-VDOM JSX)
- Full LSP 3.17 integration via `eris lsp` (diagnostics with `eris.toml` transitive `include_dirs`, hover, go-to-definition, completion, formatting)
- Shared extension core compiled directly from ErisScript to WebAssembly (`wasm/ext_core.wasm`)
- Code snippets (`fn`, `afn`, `struct`, `class`, `iface`, `unsafe`, `cimport`, `simport`, `test`, `jsx`, `main`)
- Integrated commands:
  - `ErisScript: Run Current File` (`eris run`)
  - `ErisScript: Build Current File (--release)` (`eris build --release`)
  - `ErisScript: Check Current File` (`eris check`)
  - `ErisScript: Run Tests (eris test)` (`eris test`)
  - `ErisScript: Format Document (eris fmt)` (`eris fmt --write`)
  - `ErisScript: Install Dependencies (eris install -r)` (`eris install -r`)
  - `ErisScript: Restart Language Server`
- Optional `eris.formatOnSave`

## Requirements

Install the ErisScript compiler (`eris` v1.3.3+) from [GitHub Releases](https://github.com/ErisScript/erisscript/releases), or configure `eris.serverPath` in settings.

## Settings

| Setting | Default | Description |
| --- | --- | --- |
| `eris.serverPath` | `"eris"` | Path to the `eris` compiler binary |
| `eris.serverArgs` | `["lsp"]` | Arguments passed to the language server |
| `eris.formatOnSave` | `false` | Run `eris fmt --write` on save |

## Links

- Official Website & Registry: https://erisscript.github.io
- Compiler Repository: https://github.com/ErisScript/erisscript
- Extension Source: https://github.com/ErisScript/eris-editors
