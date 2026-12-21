-- equivalentes programáticos, útiles dentro de un mapeo propio
vim.treesitter.inspect_tree({ lang = "lua" })
vim.show_pos()

-- el nodo bajo el cursor y su tipo, sin abrir ninguna ventana
local nodo = vim.treesitter.get_node()
print(nodo:type(), vim.inspect({ nodo:range() }))
