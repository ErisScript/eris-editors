# ErisScript Editor Extensions (`eris-editors`)

Official editor integrations for **[ErisScript](https://github.com/ErisScript/erisscript)** (`.ers`), powered by an **ErisScript-compiled WebAssembly core** (`core/src/ext_core.ers` → `vscode/wasm/ext_core.wasm`) and **`eris lsp`** (written in ErisScript).

| Editor | Directory | Distribution | ErisScript Usage |
| --- | --- | --- | --- |
| **VS Code / Cursor / Windsurf / VSCodium** | [`vscode/`](vscode/) | Visual Studio Marketplace · Open VSX · GitHub Releases `.vsix` | `wasm/ext_core.wasm` + `eris lsp` / `eris fmt` / `eris test` |
| **Zed** | [`zed/`](zed/) | Official [`zed-industries/extensions`](https://github.com/zed-industries/extensions) registry | Auto-downloads/runs `eris lsp` (Rust `zed_extension_api` host shim required by Zed) |
| **Neovim** | [`neovim/`](neovim/) | `lazy.nvim` (`"ErisScript/eris-editors"`, `rtp = "neovim"`) | `eris lsp` + `:ErisRun` / `:ErisBuild` / `:ErisCheck` / `:ErisTest` / `:ErisFmt` |
| **Helix** | [`helix/`](helix/) | `~/.config/helix/languages.toml` | `eris lsp` + `eris fmt` + `tree-sitter-erisscript` |
| **Emacs** | [`emacs/`](emacs/) | `erisscript-mode.el` (Emacs 28+) | `eglot` / `lsp-mode` (`eris lsp`) + `eris fmt` |
| **JetBrains** | [`jetbrains/`](jetbrains/) | LSP4IJ plugin configuration | `eris lsp` + VS Code TextMate bundle |
| **Shared Wasm Core** | [`core/`](core/) | Built into `vscode/wasm/ext_core.wasm` | 100% pure ErisScript (`--target wasm32 --release`) |

## Quick Install

### VS Code / Cursor / VSCodium
- **From `.vsix` (GitHub Releases)**:
  ```bash
  code --install-extension erisscript-1.3.3.vsix
  ```
- **Marketplace / Open VSX**: Published automatically by `.github/workflows/publish-vscode.yml` on `v*` tags (or manual `workflow_dispatch`) using **OIDC Trusted Publishing** (`--oidc` for Visual Studio Marketplace and `--trusted-publishing` for Open VSX) — no long-lived PAT secrets required.

### Zed
Search for **`ErisScript`** in `zed: extensions` (once the PR to `zed-industries/extensions` is merged), or install locally via `zed: install dev extension` pointing to `zed/`.

### Neovim (`lazy.nvim`)
```lua
{
  "ErisScript/eris-editors",
  ft = "erisscript",
  config = function(plugin)
    vim.opt.rtp:append(plugin.dir .. "/neovim")
    require("erisscript").setup()
  end,
}
```

## Development

```bash
# Test & rebuild the ErisScript Wasm core
eris test core/tests/ext_core_test.ers
bash core/build.sh

# Smoke-test & package VS Code extension
cd vscode && npm install && npm test && npx @vscode/vsce package

# Build Zed extension (requires rustup target add wasm32-wasip2)
cargo build --manifest-path zed/Cargo.toml --target wasm32-wasip2 --release
```

## License

Apache License 2.0 — see [LICENSE](LICENSE).
