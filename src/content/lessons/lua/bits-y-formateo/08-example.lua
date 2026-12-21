local LEER, ESCRIBIR, EJECUTAR = 1 << 0, 1 << 1, 1 << 2

local permisos = LEER | ESCRIBIR
local function tiene(mascara, bandera) return mascara & bandera ~= 0 end

print(tiene(permisos, ESCRIBIR))     --> true
permisos = permisos & ~ESCRIBIR      -- quitar una bandera
print(tiene(permisos, ESCRIBIR))     --> false
