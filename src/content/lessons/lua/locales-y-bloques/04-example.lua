local acciones = {}
local base = 100                    -- una sola 'base' para todas
for i = 1, 3 do
  local n = i                       -- una 'n' NUEVA por iteracion
  acciones[i] = function () return base + n end
end
print(acciones[1](), acciones[3]())  --> 101   103
