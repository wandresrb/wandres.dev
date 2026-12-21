local nodo = vim.treesitter.get_node()          -- nodo con nombre mas pequeno bajo el cursor
if nodo then
  print(nodo:type())                            -- por ejemplo function_call
  local padre = nodo:parent()                   -- ascender un nivel
  local sr, sc, er, ec = nodo:range()           -- filas y columnas en base cero
  print(vim.treesitter.get_node_text(nodo, 0))
end
