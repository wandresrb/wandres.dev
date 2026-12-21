vim.keymap.set("n", "<leader>lc", function()
  vim.lsp.codelens.enable(not vim.lsp.codelens.is_enabled())
end, { desc = "alternar code lens" })
