-- El recorrido correcto: cada arbol con la query de SU lenguaje.
-- for_each_tree entrega el arbol y el subparser al que pertenece, y desciende
-- recursivamente por todas las regiones inyectadas.
local function analizar_todo(buf)
  local parser = vim.treesitter.get_parser(buf)
  if not parser then return {} end
  parser:parse(true)

  local resultado = {}
  parser:for_each_tree(function(arbol, subparser)
    local q = query_de(subparser:lang())
    if not q then return end
    for id, nodo in q:iter_captures(arbol:root(), buf) do
      resultado[#resultado + 1] = { captura = q.captures[id], rango = { nodo:range() } }
    end
  end)
  return resultado
end
