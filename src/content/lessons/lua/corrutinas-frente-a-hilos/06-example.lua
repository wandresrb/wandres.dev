-- Recorrido en profundidad entregado nodo a nodo, escrito como se piensa.
local function nodos(arbol)
  return coroutine.wrap(function()
    local function bajar(n)
      if not n then return end
      bajar(n.izq); coroutine.yield(n.valor); bajar(n.der)
    end
    bajar(arbol)
  end)
end

for valor in nodos(mi_arbol) do print(valor) end
