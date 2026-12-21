vim.api.nvim_create_autocmd("TextYankPost", {
  desc = "Resalta brevemente el texto copiado",
  callback = function()
    vim.hl.on_yank({ higroup = "IncSearch", timeout = 150 })
  end,
})
