-- Diez millones de niveles de profundidad, espacio constante
local function contar(n)
  if n == 0 then return "fin" end
  return contar(n - 1)
end
print(contar(10000000))        --> fin

-- La version que NO es de cola desborda enseguida
local function malo(n)
  if n == 0 then return 0 end
  return 1 + malo(n - 1)       -- queda una suma pendiente al volver
end
-- malo(10000000)  --> stack overflow
