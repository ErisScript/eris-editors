;;; erisscript-mode.el --- Major mode for ErisScript (.ers) -*- lexical-binding: t; -*-

;; Author: ErisScript contributors
;; URL: https://github.com/ErisScript/eris-editors
;; Version: 0.1.0
;; Package-Requires: ((emacs "28.1"))
;; Keywords: languages, erisscript

;;; Commentary:
;; Major mode for ErisScript with font-lock, indentation, `eris fmt',
;; and automatic `eglot' / `lsp-mode' wiring for `eris lsp'.

;;; Code:

(defgroup erisscript nil
  "Major mode for editing ErisScript files."
  :group 'languages)

(defcustom erisscript-command "eris"
  "Path to the `eris' CLI executable."
  :type 'string
  :group 'erisscript)

(defvar erisscript-mode-syntax-table
  (let ((st (make-syntax-table)))
    (modify-syntax-entry ?/ ". 124b" st)
    (modify-syntax-entry ?* ". 23" st)
    (modify-syntax-entry ?\n "> b" st)
    (modify-syntax-entry ?\' "\"" st)
    (modify-syntax-entry ?\" "\"" st)
    (modify-syntax-entry ?` "\"" st)
    (modify-syntax-entry ?_ "w" st)
    st)
  "Syntax table for `erisscript-mode'.")

(defconst erisscript-keywords
  '("function" "const" "let" "class" "struct" "interface" "enum" "type"
    "import" "export" "from" "return" "if" "else" "for" "of" "in" "while"
    "do" "switch" "case" "default" "break" "continue" "try" "catch" "finally"
    "throw" "new" "this" "super" "extends" "implements" "async" "await"
    "unsafe" "true" "false" "null" "void" "typeof" "as"))

(defconst erisscript-builtin-types
  '("number" "float64" "float32" "int" "int64" "int32" "int16" "int8"
    "uint" "uint64" "uint32" "uint16" "uint8" "bool" "char" "char32"
    "string" "str" "stringview" "never"))

(defvar erisscript-font-lock-keywords
  `((,(regexp-opt erisscript-keywords 'words) . font-lock-keyword-face)
    (,(regexp-opt erisscript-builtin-types 'words) . font-lock-type-face)
    ("\\_<function\\s-+\\([A-Za-z_][A-Za-z0-9_]*\\)" 1 font-lock-function-name-face)
    ("\\_<\\(?:class\\|struct\\|interface\\|enum\\|type\\)\\s-+\\([A-Za-z_][A-Za-z0-9_]*\\)" 1 font-lock-type-face)))

(defun erisscript-format-buffer ()
  "Format the current buffer using `eris fmt'."
  (interactive)
  (when (buffer-file-name)
    (call-process erisscript-command nil nil nil "fmt" "--write" (buffer-file-name))
    (revert-buffer :ignore-auto :noconfirm :preserve-modes)))

;;;###autoload
(define-derived-mode erisscript-mode prog-mode "ErisScript"
  "Major mode for editing ErisScript (`.ers') source files."
  :syntax-table erisscript-mode-syntax-table
  (setq-local comment-start "// ")
  (setq-local comment-end "")
  (setq-local comment-start-skip "//+\\s-*")
  (setq-local indent-tabs-mode nil)
  (setq-local tab-width 2)
  (setq-local font-lock-defaults '(erisscript-font-lock-keywords)))

;;;###autoload
(add-to-list 'auto-mode-alist '("\\.ers\\'" . erisscript-mode))

(with-eval-after-load 'eglot
  (add-to-list 'eglot-server-programs
               `(erisscript-mode . (,erisscript-command "lsp"))))

(with-eval-after-load 'lsp-mode
  (add-to-list 'lsp-language-id-configuration '(erisscript-mode . "erisscript"))
  (lsp-register-client
   (make-lsp-client
    :new-connection (lsp-stdio-connection (lambda () (list erisscript-command "lsp")))
    :activation-fn (lsp-activate-on "erisscript")
    :server-id 'eris-lsp)))

(provide 'erisscript-mode)
;;; erisscript-mode.el ends here
