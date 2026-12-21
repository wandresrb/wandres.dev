local function enOrden(nodo)
  if nodo == nil then return end
  enOrden(nodo.izq)
  coroutine.yield(nodo.valor)     -- suspende en mitad de la recursion
  enOrden(nodo.der)
end

local function valores(raiz)
  return coroutine.wrap(function() enOrden(raiz) end)
end

for v in valores(arbol) do print(v) end
