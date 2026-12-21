-- Propiedades calculadas: la clave nunca existe, siempre se computa
local Circulo = {}
Circulo.__index = function(self, clave)
  if clave == "area" then
    return math.pi * self.radio^2
  elseif clave == "perimetro" then
    return 2 * math.pi * self.radio
  end
  return rawget(Circulo, clave)      -- si no, los métodos normales
end

local c = setmetatable({radio = 2}, Circulo)
print(c.area, c.perimetro)          --> 12.566370614359  12.566370614359
