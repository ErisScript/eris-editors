# Helix Support for ErisScript

Official Helix configuration using [`ErisScript/tree-sitter-erisscript`](https://github.com/ErisScript/tree-sitter-erisscript) and `eris lsp`.

## Install

1. Ensure `eris` is installed and on `PATH`.
2. Merge [`languages.toml`](languages.toml) into `~/.config/helix/languages.toml`.
3. Fetch and compile the tree-sitter grammar:
   ```bash
   hx --grammar fetch && hx --grammar build
   ```
4. Verify with `hx --health erisscript`.
