local M = {}

local defaults = {
  cmd = { "eris", "lsp" },
  eris_bin = "eris",
  format_on_save = false,
}

local function run_eris_cmd(args, buf)
  local file = vim.api.nvim_buf_get_name(buf or 0)
  local cmd = { defaults.eris_bin }
  for _, a in ipairs(args) do
    table.insert(cmd, a == "%file%" and file or a)
  end
  vim.cmd("split | terminal " .. table.concat(vim.tbl_map(vim.fn.shellescape, cmd), " "))
end

local function format_buf(buf)
  local file = vim.api.nvim_buf_get_name(buf or 0)
  if file == "" then
    return
  end
  vim.fn.system({ defaults.eris_bin, "fmt", "--write", file })
  if vim.v.shell_error == 0 then
    vim.cmd("checktime")
  else
    vim.notify("eris fmt failed", vim.log.levels.WARN)
  end
end

function M.setup(opts)
  opts = vim.tbl_deep_extend("force", defaults, opts or {})
  defaults = opts

  local group = vim.api.nvim_create_augroup("ErisScript", { clear = true })

  vim.api.nvim_create_autocmd("FileType", {
    group = group,
    pattern = "erisscript",
    callback = function(ev)
      local root_files = { "eris.toml", ".git" }
      local root = vim.fs.dirname(vim.fs.find(root_files, { path = ev.file, upward = true })[1] or ev.file)
      vim.lsp.start({
        name = "eris-lsp",
        cmd = opts.cmd,
        root_dir = root,
      })
    end,
  })

  if opts.format_on_save then
    vim.api.nvim_create_autocmd("BufWritePost", {
      group = group,
      pattern = "*.ers",
      callback = function(ev)
        format_buf(ev.buf)
      end,
    })
  end

  vim.api.nvim_create_user_command("ErisRun", function()
    vim.cmd("write")
    run_eris_cmd({ "run", "%file%" }, 0)
  end, {})

  vim.api.nvim_create_user_command("ErisBuild", function()
    vim.cmd("write")
    run_eris_cmd({ "build", "%file%", "--release" }, 0)
  end, {})

  vim.api.nvim_create_user_command("ErisCheck", function()
    vim.cmd("write")
    run_eris_cmd({ "check", "%file%" }, 0)
  end, {})

  vim.api.nvim_create_user_command("ErisTest", function()
    vim.cmd("write")
    run_eris_cmd({ "test" }, 0)
  end, {})

  vim.api.nvim_create_user_command("ErisFmt", function()
    vim.cmd("write")
    format_buf(0)
  end, {})
end

return M
