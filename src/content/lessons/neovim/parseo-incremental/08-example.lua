-- Recorrer los arboles de un buffer con inyecciones.
-- for_each_tree entrega el TSTree y el LanguageTree al que pertenece.
local lt = assert(vim.treesitter.get_parser(0))
lt:parse(true)
lt:for_each_tree(function(arbol, subparser)
  local r = arbol:root()
  print(subparser:lang(), r:start(), r:end_())
end)
