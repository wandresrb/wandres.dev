local function enProfundidad(raiz)
  local pila = { raiz }              -- historia: las ramas por visitar
  return function()
    local nodo = table.remove(pila)
    if nodo == nil then return nil end
    for k = #nodo.hijos, 1, -1 do
      pila[#pila + 1] = nodo.hijos[k]
    end
    return nodo
  end
end

for nodo in enProfundidad(arbol) do print(nodo.nombre) end
