local buf = 0
local parser = assert(vim.treesitter.get_parser(buf))
local lang = parser:lang()
local root = parser:parse()[1]:root()
local q = assert(vim.treesitter.query.get(lang, "locals"), "este lenguaje no trae locals")

for id, nodo in q:iter_captures(root, buf) do
  local captura = q.captures[id]        -- local.scope, local.definition, local.reference
  if captura:find("definition") then
    print("define", vim.treesitter.get_node_text(nodo, buf))
  end
end
