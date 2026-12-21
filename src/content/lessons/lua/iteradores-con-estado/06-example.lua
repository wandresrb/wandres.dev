local function pasoProfundidad(est)        -- funcion unica, compartida
  local nodo = table.remove(est.pila)
  if nodo == nil then return nil end
  for k = #nodo.hijos, 1, -1 do
    est.pila[#est.pila + 1] = nodo.hijos[k]
  end
  est.visitados = est.visitados + 1
  return nodo
end

local function enProfundidad(raiz)
  return pasoProfundidad, { pila = { raiz }, visitados = 0 }, nil
end
