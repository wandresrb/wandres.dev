local Lista = {}

local function siguienteNodo(_, nodo)      -- ignora el estado invariante
  nodo = nodo.sig
  if nodo then return nodo, nodo.valor end -- primero la posicion, luego el dato
end

function Lista.nodos(lista)
  return siguienteNodo, nil, lista         -- la cabecera hace de centinela
end

-- la cabecera lleva el mismo campo sig que los nodos, asi que no hay caso especial
local l = { sig = { valor = "a", sig = { valor = "b" } } }
for nodo, valor in Lista.nodos(l) do print(valor) end
