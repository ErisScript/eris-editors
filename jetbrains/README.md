# JetBrains Support for ErisScript (LSP4IJ)

Official JetBrains IDE (IntelliJ IDEA, CLion, RustRover, WebStorm, Fleet-compatible) integration via the [LSP4IJ](https://github.com/redhat-developer/lsp4ij) plugin and `eris lsp`.

## Setup

1. Install **eris** and ensure it is available on `PATH`.
2. Install the **LSP4IJ** plugin from JetBrains Marketplace.
3. Open **Settings | Languages & Frameworks | Language Servers** and click **+ (Add)** using the values from [`lsp4ij-server.json`](lsp4ij-server.json):
   - **Name**: `ErisScript LSP`
   - **Command**: `eris lsp`
   - **File name pattern**: `*.ers`
   - **Language Id**: `erisscript`
4. Optional syntax highlighting: add the TextMate bundle from `../vscode/syntaxes/` under **Settings | Editor | TextMate Bundles**.
