const assert = require("assert");
const fs = require("fs");
const Module = require("module");
const path = require("path");

const root = path.resolve(__dirname, "..");

// 1. Validate JSON assets
for (const rel of [
  "package.json",
  "language-configuration.json",
  "syntaxes/erisscript.tmLanguage.json",
  "snippets/erisscript.json",
]) {
  const full = path.join(root, rel);
  assert.ok(fs.existsSync(full), `missing ${rel}`);
  JSON.parse(fs.readFileSync(full, "utf8"));
}
assert.ok(fs.existsSync(path.join(root, "images", "icon.png")), "missing icon.png");
assert.ok(fs.existsSync(path.join(root, "wasm", "ext_core.wasm")), "missing ext_core.wasm");

// 2. Load extension.js with minimal mocks for `vscode` and `vscode-languageclient/node`
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "vscode") {
    return {
      StatusBarAlignment: { Left: 1, Right: 2 },
      window: {
        createStatusBarItem: () => ({ show() {}, text: "", tooltip: "", command: "" }),
        createTerminal: () => ({ show() {}, sendText() {}, exitStatus: undefined }),
        showErrorMessage() {},
        showWarningMessage() {},
      },
      workspace: {
        getConfiguration: () => ({ get: (_k, d) => d }),
        createFileSystemWatcher: () => ({}),
        onDidSaveTextDocument: () => ({ dispose() {} }),
      },
      commands: {
        registerCommand: () => ({ dispose() {} }),
      },
    };
  }
  if (request === "vscode-languageclient/node") {
    return {
      TransportKind: { stdio: 0 },
      LanguageClient: class {
        async start() {}
        async stop() {}
      },
    };
  }
  return origLoad.apply(this, arguments);
};

const ext = require(path.join(root, "extension.js"));
assert.strictEqual(typeof ext.activate, "function");
assert.strictEqual(typeof ext.deactivate, "function");

(async () => {
  const ctx = { extensionPath: root, subscriptions: [] };
  const core = await ext._internal.loadWasmCore(ctx);
  assert.ok(core, "ext_core.wasm must load");
  assert.strictEqual(ext._internal.decodeCoreVersion(core.eris_ext_version()), "1.3.3");
  await ext.activate(ctx);
  assert.strictEqual(ext._internal.isErsFilePath("/tmp/foo.ers"), true);
  assert.strictEqual(ext._internal.isErsFilePath("/tmp/foo.ts"), false);
  assert.strictEqual(ext._internal.isTestFilePath("/tmp/math_test.ers"), true);
  assert.strictEqual(ext._internal.isTestFilePath("/tmp/test_math.ers"), true);
  assert.strictEqual(ext._internal.isTestFilePath("/tmp/main.ers"), false);
  await ext.deactivate();
  console.log("VS CODE EXTENSION SMOKE TEST OK");
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
