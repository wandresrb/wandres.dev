local function tarde()
  local n = 0
  local a = function() return n end
  for _ = 1, 3 do end            -- pasa el tiempo, n sigue viva
  local b = function() n = n + 1 end
  return a, b
end

local leer, subir = tarde()
subir()
print(leer())                    --> 1, comparten la misma celda
