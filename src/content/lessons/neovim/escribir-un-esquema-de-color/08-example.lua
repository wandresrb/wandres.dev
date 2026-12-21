vim.api.nvim_create_autocmd("ColorScheme", {
  pattern = "mitema",
  callback = function()
    vim.api.nvim_set_hl(0, "Comment", { fg = "#7f849c", italic = false })
  end,
})
