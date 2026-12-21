-- Los tres caminos, provocados a proposito.
local a = table.create(1024)
for i = 1, 1024 do a[i] = i end
a[900] = nil          -- vector lleno hasta el final: camino dos, devuelve 1024
a[1024] = nil         -- ultimo hueco vacio: camino uno, busqueda binaria

local b = {}
for i = 1, 8 do b[i] = i end
for i = 9, 20 do b[i] = i end   -- parte de la secuencia acaba en la dispersion
print(#b)             -- camino tres: duplicacion mas busqueda binaria
