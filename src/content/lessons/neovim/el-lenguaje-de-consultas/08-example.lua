local consulta = vim.treesitter.query.parse("lua", [[
  (function_declaration
    name: (identifier) @nombre
    parameters: (parameters) @params)
]])

local parser = assert(vim.treesitter.get_parser(0, "lua"))
local raiz = parser:parse()[1]:root()

for id, nodo in consulta:iter_captures(raiz, 0) do
  local captura = consulta.captures[id]
  print(captura, vim.treesitter.get_node_text(nodo, 0))
end
