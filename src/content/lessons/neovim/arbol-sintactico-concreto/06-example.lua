local parser = vim.treesitter.get_parser(0)
if not parser then return end          -- el buffer no tiene parser: no hay arbol
local raiz = parser:parse()[1]:root()

for hijo, campo in raiz:iter_children() do
  if hijo:named() then
    local texto = vim.treesitter.get_node_text(hijo, 0)
    print(campo or "-", hijo:type(), vim.split(texto, "\n")[1])
  end
end

-- Acceso por papel, no por posicion
local primera = raiz:named_child(0)
local cuerpo = primera and primera:field("body")[1]
if cuerpo then
  local fila_ini = cuerpo:start()
  local fila_fin = cuerpo:end_()
  print("el cuerpo ocupa de la linea", fila_ini, "a la", fila_fin)
end
