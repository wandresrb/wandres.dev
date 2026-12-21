local a = "identificador"
local b = "identi" .. "ficador"     -- construida en tiempo de ejecución
print(a == b)                       -- true: y ademas son el mismo objeto

local largo1 = string.rep("x", 100)
local largo2 = string.rep("x", 100)
print(largo1 == largo2)             -- true, pero son dos objetos distintos
