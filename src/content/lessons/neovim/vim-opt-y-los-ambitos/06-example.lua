-- after/ftplugin/python.lua  -- se ejecuta por cada buffer de Python
vim.opt_local.shiftwidth = 4
vim.opt_local.expandtab = true
vim.opt_local.colorcolumn = "88"

-- Equivalente con autocomando, util si prefieres un unico archivo
vim.api.nvim_create_autocmd("FileType", {
  pattern = { "markdown", "gitcommit" },
  group = vim.api.nvim_create_augroup("opciones_prosa", { clear = true }),
  callback = function()
    vim.opt_local.wrap = true
    vim.opt_local.spell = true
    vim.opt_local.linebreak = true
  end,
})
