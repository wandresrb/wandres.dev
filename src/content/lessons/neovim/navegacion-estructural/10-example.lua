-- Enter crece, Retroceso encoge. Funcionan desde Normal, porque select
-- inicia la seleccion visual si aun no hay ninguna.
vim.keymap.set({ "n", "x" }, "<CR>", function()
  vim.treesitter.select("parent")
end, { desc = "crecer seleccion" })

vim.keymap.set("x", "<BS>", function()
  vim.treesitter.select("child")
end, { desc = "reducir seleccion" })
