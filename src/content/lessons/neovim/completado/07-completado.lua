-- Tab y Shift-Tab navegan el menú; si no hay menú, hacen lo de siempre.
-- (Esta función crecerá al final de la lección: Tab tendrá UN mapeo con
-- varios escalones, nunca varios mapeos.)
vim.keymap.set("i", "<Tab>", function()
  return vim.fn.pumvisible() == 1 and "<C-n>" or "<Tab>"
end, { expr = true, desc = "Completado: siguiente" })

vim.keymap.set("i", "<S-Tab>", function()
  return vim.fn.pumvisible() == 1 and "<C-p>" or "<S-Tab>"
end, { expr = true, desc = "Completado: anterior" })

-- Ctrl-Espacio pide el completado del LSP sin esperar al autotrigger.
vim.keymap.set("i", "<C-Space>", function()
  vim.lsp.completion.get()
end, { desc = "Completado: invocar LSP" })
