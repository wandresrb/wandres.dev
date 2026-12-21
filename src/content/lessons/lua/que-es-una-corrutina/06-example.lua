local function recorrer(nodo)
  if not nodo then return end
  recorrer(nodo.izq)
  coroutine.yield(nodo.valor)     -- la recursion entera queda congelada aqui
  recorrer(nodo.der)
end
