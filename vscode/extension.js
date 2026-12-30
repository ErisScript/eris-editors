const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const vscode = require("vscode");
const { LanguageClient, TransportKind } = require("vscode-languageclient/node");

let client = null;
let statusBarItem = null;
let terminal = null;
let coreExports = null;

function readWasmString(lenFn, byteFn) {
  if (!lenFn || !byteFn) {
    return null;
  }
  const len = Number(lenFn());
  let out = "";
  for (let i = 0; i < len; i++) {
    out += String.fromCharCode(Number(byteFn(BigInt(i))));
  }
  return out;
}

function decodeCoreVersion(raw) {
  const n = Number(raw);
  const major = Math.floor(n / 10000);
  const minor = Math.floor((n % 10000) / 100);
  const patch = n % 100;
  return `${major}.${minor}.${patch}`;
}

async function loadWasmCore(context) {
  const wasmPath = path.join(context.extensionPath, "wasm", "ext_core.wasm");
  if (!fs.existsSync(wasmPath)) {
    return null;
  }
  try {
    const bytes = fs.readFileSync(wasmPath);
    const mod = new WebAssembly.Module(bytes);
    const env = {};
    for (const imp of WebAssembly.Module.imports(mod)) {
      if (imp.module === "env") {
        env[imp.name] = () => {
          throw new Error(`ErisScript Wasm core trap: ${imp.name}`);
        };
      }
    }
    const inst = await WebAssembly.instantiate(mod, { env });
    return inst.exports;
  } catch (err) {
    console.warn("ErisScript: failed to load ext_core.wasm, falling back to JS defaults:", err);
    return null;
  }
}

function isErsFilePath(filePath) {
  if (!filePath || !filePath.includes(".")) {
    return false;
  }
  const ext = path.extname(filePath).slice(1);
  if (ext.length !== 3) {
    return false;
  }
  if (coreExports && coreExports.eris_ext_is_ers_ext) {
    return (
      Number(
        coreExports.eris_ext_is_ers_ext(
          BigInt(ext.charCodeAt(0)),
          BigInt(ext.charCodeAt(1)),
          BigInt(ext.charCodeAt(2))
        )
      ) === 1
    );
  }
  return ext.toLowerCase() === "ers";
}

function isTestFilePath(filePath) {
  const base = path.basename(filePath, path.extname(filePath));
  if (base.length < 5) {
    return false;
  }
  if (coreExports && coreExports.eris_ext_is_test_prefix && coreExports.eris_ext_is_test_suffix) {
    const p = Number(
      coreExports.eris_ext_is_test_prefix(
        BigInt(base.charCodeAt(0)),
        BigInt(base.charCodeAt(1)),
        BigInt(base.charCodeAt(2)),
        BigInt(base.charCodeAt(3)),
        BigInt(base.charCodeAt(4))
      )
    );
    const n = base.length;
    const s = Number(
      coreExports.eris_ext_is_test_suffix(
        BigInt(base.charCodeAt(n - 5)),
        BigInt(base.charCodeAt(n - 4)),
        BigInt(base.charCodeAt(n - 3)),
        BigInt(base.charCodeAt(n - 2)),
        BigInt(base.charCodeAt(n - 1))
      )
    );
    return p === 1 || s === 1;
  }
  return base.startsWith("test_") || base.endsWith("_test");
}

function getDefaults() {
  const cmd = coreExports
    ? readWasmString(coreExports.eris_ext_lsp_cmd_len, coreExports.eris_ext_lsp_cmd_byte) || "eris"
    : "eris";
  const arg = coreExports
    ? readWasmString(coreExports.eris_ext_lsp_arg_len, coreExports.eris_ext_lsp_arg_byte) || "lsp"
    : "lsp";
  const version = coreExports && coreExports.eris_ext_version
    ? decodeCoreVersion(coreExports.eris_ext_version())
    : "1.3.3";
  return { cmd, arg, version };
}

function getServerConfig() {
  const defaults = getDefaults();
  const config = vscode.workspace.getConfiguration("eris");
  const command = config.get("serverPath", defaults.cmd) || defaults.cmd;
  const args = config.get("serverArgs", [defaults.arg]);
  return { command, args, defaults };
}

function getTerminal() {
  if (!terminal || terminal.exitStatus !== undefined) {
    terminal = vscode.window.createTerminal("ErisScript");
  }
  return terminal;
}

function shellQuote(value) {
  if (process.platform === "win32") {
    return `"${String(value).replace(/"/g, '\\"')}"`;
  }
  return `'${String(value).replace(/'/g, `'\\''`)}'`;
}

function runInTerminal(subArgs) {
  const { command } = getServerConfig();
  const term = getTerminal();
  term.show(true);
  const full = [shellQuote(command), ...subArgs.map(shellQuote)].join(" ");
  term.sendText(full);
}

function getActiveErsFile() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage("No active ErisScript editor.");
    return null;
  }
  const filePath = editor.document.uri.fsPath;
  if (!isErsFilePath(filePath)) {
    vscode.window.showWarningMessage("Active file is not an ErisScript (.ers) file.");
    return null;
  }
  return filePath;
}

function updateStatusBar(text, tooltip) {
  if (!statusBarItem) {
    return;
  }
  statusBarItem.text = text;
  statusBarItem.tooltip = tooltip;
  statusBarItem.show();
}

async function startClient(context) {
  const { command, args, defaults } = getServerConfig();
  const serverOptions = {
    command,
    args,
    transport: TransportKind.stdio,
  };
  const clientOptions = {
    documentSelector: [{ scheme: "file", language: "erisscript" }],
    synchronize: {
      fileEvents: vscode.workspace.createFileSystemWatcher("**/*.ers"),
    },
  };

  client = new LanguageClient(
    "eris-lsp",
    "ErisScript Language Server",
    serverOptions,
    clientOptions
  );

  try {
    await client.start();
    updateStatusBar(
      `$(zap) ErisScript ${defaults.version}`,
      `ErisScript LSP running (${command} ${args.join(" ")}). Click to restart.`
    );
  } catch (err) {
    updateStatusBar(
      `$(warning) ErisScript LSP`,
      `Failed to start LSP (${err.message || err}). Click to retry.`
    );
    vscode.window.showErrorMessage(
      `Failed to start ErisScript LSP ('${command} ${args.join(" ")}'). ` +
        `Ensure 'eris' is installed on PATH or configure 'eris.serverPath'. (${err.message || err})`
    );
  }
  if (context) {
    context.subscriptions.push(client);
  }
}

async function restartClient(context) {
  if (client) {
    try {
      await client.stop();
    } catch (_) {}
    client = null;
  }
  await startClient(context);
}

function formatFileWithCli(filePath) {
  const { command } = getServerConfig();
  return new Promise((resolve, reject) => {
    execFile(command, ["fmt", "--write", filePath], (err, _stdout, stderr) => {
      if (err) {
        reject(new Error(stderr || err.message));
        return;
      }
      resolve();
    });
  });
}

async function activate(context) {
  coreExports = await loadWasmCore(context);
  const defaults = getDefaults();

  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  statusBarItem.command = "eris.restartServer";
  statusBarItem.text = `$(sync~spin) ErisScript ${defaults.version}`;
  statusBarItem.tooltip = "Starting ErisScript Language Server...";
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  context.subscriptions.push(
    vscode.commands.registerCommand("eris.runFile", async () => {
      const f = getActiveErsFile();
      if (!f) { return; }
      await vscode.window.activeTextEditor.document.save();
      runInTerminal(["run", f]);
    }),
    vscode.commands.registerCommand("eris.buildRelease", async () => {
      const f = getActiveErsFile();
      if (!f) { return; }
      await vscode.window.activeTextEditor.document.save();
      runInTerminal(["build", f, "--release"]);
    }),
    vscode.commands.registerCommand("eris.checkFile", async () => {
      const f = getActiveErsFile();
      if (!f) { return; }
      await vscode.window.activeTextEditor.document.save();
      runInTerminal(["check", f]);
    }),
    vscode.commands.registerCommand("eris.runTests", async () => {
      const editor = vscode.window.activeTextEditor;
      if (editor && isErsFilePath(editor.document.uri.fsPath)) {
        await editor.document.save();
        if (isTestFilePath(editor.document.uri.fsPath)) {
          runInTerminal(["test", editor.document.uri.fsPath]);
          return;
        }
      }
      runInTerminal(["test"]);
    }),
    vscode.commands.registerCommand("eris.formatDocument", async () => {
      const f = getActiveErsFile();
      if (!f) { return; }
      await vscode.window.activeTextEditor.document.save();
      try {
        await formatFileWithCli(f);
      } catch (err) {
        vscode.window.showErrorMessage(`ErisScript format failed: ${err.message}`);
      }
    }),
    vscode.commands.registerCommand("eris.installDeps", () => {
      runInTerminal(["install", "-r"]);
    }),
    vscode.commands.registerCommand("eris.restartServer", () => restartClient(context)),
    vscode.workspace.onDidSaveTextDocument((doc) => {
      if (doc.languageId !== "erisscript") {
        return;
      }
      const config = vscode.workspace.getConfiguration("eris");
      if (!config.get("formatOnSave", false)) {
        return;
      }
      formatFileWithCli(doc.uri.fsPath).catch((err) => {
        vscode.window.showWarningMessage(`ErisScript formatOnSave failed: ${err.message}`);
      });
    })
  );

  await startClient(context);
}

function deactivate() {
  if (!client) {
    return undefined;
  }
  return client.stop();
}

module.exports = {
  activate,
  deactivate,
  _internal: {
    loadWasmCore,
    decodeCoreVersion,
    isErsFilePath,
    isTestFilePath,
  },
};
