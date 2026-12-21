vim.lsp.inline_completion.enable()

-- Un solo mapeo de Tab, tres escalones:
--   1. hay menú de completado  → navegarlo
--   2. hay sugerencia inline   → aceptarla (get() devuelve false si no hay)
--   3. nada de lo anterior     → un Tab de toda la vida
vim.keymap.set("i", "<Tab>", function()
  if vim.fn.pumvisible() == 1 then return "<C-n>" end
  if vim.lsp.inline_completion.get() then return end
  return "<Tab>"
end, { expr = true, desc = "Completado: menú → inline → Tab" })
