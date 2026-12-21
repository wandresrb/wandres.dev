-- match asocia cada identificador de captura con una LISTA de nodos.
-- pred es la directiva entera: pred[1] es el nombre, pred[2] la captura,
-- y del tercero en adelante los argumentos literales.
vim.treesitter.query.add_predicate("mas-largo-que?", function(match, _, source, pred)
  local nodos = match[pred[2]]
  if not nodos or #nodos == 0 then return true end
  local limite = tonumber(pred[3])
  for _, nodo in ipairs(nodos) do
    if #vim.treesitter.get_node_text(nodo, source) <= limite then
      return false
    end
  end
  return true
end, { force = true })

vim.treesitter.query.add_directive("marcar-dudoso!", function(_, _, _, _, metadata)
  metadata.priority = 130
end, { force = true })
