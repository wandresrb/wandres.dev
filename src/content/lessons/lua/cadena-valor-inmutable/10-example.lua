-- Antipatrón: coste cuadrático en tiempo y en basura generada
local buf = ""
for i = 1, 100000 do
  buf = buf .. tostring(i) .. ","
end
