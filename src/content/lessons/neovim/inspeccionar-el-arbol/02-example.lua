-- Abrir el visor para el buffer actual: sin opciones deduce el lenguaje del filetype
vim.keymap.set("n", "<leader>ti", function()
  vim.treesitter.inspect_tree()
end, { desc = "Inspeccionar el arbol" })

-- Abrir el editor de consultas, equivalente al comando :EditQuery
vim.keymap.set("n", "<leader>tq", function()
  vim.treesitter.query.edit()
end, { desc = "Editar una query" })
