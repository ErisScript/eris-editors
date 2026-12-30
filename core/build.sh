#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ERIS_BIN="${ERIS:-eris}"
OUT_WASM="$SCRIPT_DIR/dist/ext_core.wasm"
VSCODE_WASM="$REPO_ROOT/vscode/wasm/ext_core.wasm"

mkdir -p "$SCRIPT_DIR/dist" "$REPO_ROOT/vscode/wasm"
"$ERIS_BIN" build "$SCRIPT_DIR/src/ext_core.ers" --target wasm32 --release -o "$OUT_WASM"
cp "$OUT_WASM" "$VSCODE_WASM"
echo "Built $OUT_WASM and copied to $VSCODE_WASM"
