local parser = assert(vim.treesitter.get_parser(0))
local raiz = parser:parse()[1]:root()

-- El nodo con nombre mas pequenio que cubre un rango dado
local n = raiz:named_descendant_for_range(10, 4, 10, 12)
print(n:type(), n:has_error())

-- Subir hasta el primer ancestro de un tipo concreto
local function ancestro(nodo, tipo)
  while nodo and nodo:type() ~= tipo do
    nodo = nodo:parent()
  end
  return nodo
end
