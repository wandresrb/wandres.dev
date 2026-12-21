-- comprobacion final desde Lua: cuenta las coincidencias reales
local consulta = vim.treesitter.query.parse("lua", [[
  (function_declaration name: (identifier) @nombre)
]])
local raiz = assert(vim.treesitter.get_parser(0, "lua")):parse()[1]:root()

local total = 0
for _, _, _ in consulta:iter_captures(raiz, 0) do
  total = total + 1
end
print(("coincidencias: %d"):format(total))
