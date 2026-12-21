-- Predicado propio: cierto si TODOS los nodos capturados superan cierta longitud.
-- match asocia cada identificador de captura con una LISTA de nodos, siempre,
-- aunque el patron no lleve cuantificadores.
vim.treesitter.query.add_predicate("mas-largo-que?", function(match, _, buf, pred)
  local nodos = match[pred[2]]
  if not nodos or #nodos == 0 then return true end
  local limite = tonumber(pred[3])
  for _, nodo in ipairs(nodos) do
    if #vim.treesitter.get_node_text(nodo, buf) <= limite then return false end
  end
  return true
end, { force = true })
