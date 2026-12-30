# ErisScript for Neovim

Official Neovim plugin for [ErisScript](https://github.com/ErisScript/erisscript) (`.ers`) with syntax highlighting, `eris lsp` auto-attachment, and commands (`:ErisRun`, `:ErisBuild`, `:ErisCheck`, `:ErisTest`, `:ErisFmt`).

## Installation (`lazy.nvim`)

```lua
{
  "ErisScript/eris-editors",
  ft = "erisscript",
  config = function(plugin)
    vim.opt.rtp:append(plugin.dir .. "/neovim")
    require("erisscript").setup({
      cmd = { "eris", "lsp" },
      eris_bin = "eris",
      format_on_save = false,
    })
  end,
}
```
