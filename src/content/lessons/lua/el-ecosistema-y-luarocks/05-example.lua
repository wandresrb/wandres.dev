-- Detectar globales nuevos creados al cargar un modulo
local antes = {}
for k in pairs(_G) do antes[k] = true end

local m = require("candidata")

for k in pairs(_G) do
  if not antes[k] then print("global nuevo:", k) end
end
print("devuelve:", type(m))   -- lo sano es table o function
