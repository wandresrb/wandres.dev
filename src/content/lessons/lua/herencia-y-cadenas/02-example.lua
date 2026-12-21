local Animal = {}
Animal.__index = Animal

function Animal.nuevo(nombre)
  return setmetatable({ nombre = nombre }, Animal)
end

function Animal:describir()
  return self.nombre .. " hace " .. self:sonido()
end

function Animal:sonido() return "nada" end

-- La subclase
local Perro = setmetatable({}, { __index = Animal })
Perro.__index = Perro

function Perro.nuevo(nombre, raza)
  local p = Animal.nuevo(nombre)
  p.raza = raza
  return setmetatable(p, Perro)
end

function Perro:sonido() return "guau" end

local p = Perro.nuevo("Rex", "pastor")
print(p:describir())   --> Rex hace guau
