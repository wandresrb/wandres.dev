-- rotar un indice en un anillo de n elementos, con desplazamiento negativo
local n = 5
for d = -2, 2 do
  io.write(((3 - 1 + d) % n) + 1, " ")   --> 1 2 3 4 5
end
