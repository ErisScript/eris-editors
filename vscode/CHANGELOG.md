# Changelog

## 1.3.4 (2027-01-01)

- Fixed TextMate grammar scopes: this/super, class/struct/type names, function and method declarations and calls, properties, and operators now receive proper scopes and are colored by themes (the declaration rules were shadowed by the keyword rules, leaving those tokens in the default foreground)
- Added the ErisScript Cappuccino color theme

## 1.3.3 (2026-12-30)

- Initial standalone official release in `ErisScript/eris-editors`
- Shared ErisScript-compiled WebAssembly core (`wasm/ext_core.wasm`)
- Full LSP integration (`eris lsp` with `eris.toml` transitive `include_dirs`)
- Commands for `eris run`, `eris build --release`, `eris check`, `eris test`, `eris fmt`, `eris install -r`, and server restart
- Enhanced TextMate grammar (JSX, `export ... from`, `struct`, `unsafe`, `atomic`, FFI types, `std:`/`c:` imports)
- 11 ErisScript snippets and optional `eris.formatOnSave`
