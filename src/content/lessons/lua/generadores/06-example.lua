local function recorrer(nodo)
  if nodo == nil then return end
  recorrer(nodo.izq)
  coroutine.yield(nodo.valor)
  recorrer(nodo.der)
end

local function valores(raiz)
  return coroutine.wrap(function() recorrer(raiz) end)
end

for v in valores(arbol) do
  if v > 100 then break end
  procesar(v)
end
