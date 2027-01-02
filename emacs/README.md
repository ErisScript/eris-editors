# Emacs Support for ErisScript

Provides `erisscript-mode.el` for Emacs 28+ with syntax highlighting, `eris fmt` buffer formatting, and built-in registration for both `eglot` and `lsp-mode` using `eris lsp`.

## Install (`use-package` + `vc`)

```elisp
(use-package erisscript-mode
  :load-path "/path/to/eris-editors/emacs"
  :mode "\\.ers\\'"
  :hook (erisscript-mode . eglot-ensure))
```

## Tree-sitter (Emacs 29+)

```elisp
(add-to-list 'treesit-language-source-alist
             '(erisscript "https://github.com/ErisScript/tree-sitter-erisscript"))
```
