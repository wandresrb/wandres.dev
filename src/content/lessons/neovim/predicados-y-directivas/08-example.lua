-- El rango correcto de una captura, con offset y trim ya aplicados.
-- get_range devuelve seis valores: fila, columna y byte de inicio, y los tres del final.
for id, nodo, metadata in consulta:iter_captures(raiz, 0) do
  local r = vim.treesitter.get_range(nodo, 0, metadata[id])
  print(consulta.captures[id], r[1], r[2], r[4], r[5])
end
