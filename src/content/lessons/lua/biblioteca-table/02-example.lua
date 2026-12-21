local t = { "a", "b", "c" }

table.insert(t, "d")        -- al final: coste constante amortizado
table.insert(t, 1, "z")     -- en la posicion 1: desplaza n elementos
--> { "z", "a", "b", "c", "d" }

local ultimo = table.remove(t)      -- quita y devuelve el ultimo
local primero = table.remove(t, 1)  -- quita el primero y compacta
print(ultimo, primero)              --> d   z
