local Animal = {}
Animal.__index = Animal              -- las instancias delegan en Animal

function Animal.nuevo(nombre)
  return setmetatable({nombre = nombre}, Animal)
end

function Animal:describir()
  return self.nombre .. " hace " .. self:sonido()
end

function Animal:sonido()
  return "un ruido indefinido"
end

local Perro = setmetatable({}, {__index = Animal})   -- Perro delega en Animal
Perro.__index = Perro                                 -- y sus instancias en Perro

function Perro.nuevo(nombre)
  return setmetatable({nombre = nombre}, Perro)
end

function Perro:sonido()
  return "guau"
end

print(Perro.nuevo("Nut"):describir())   --> Nut hace guau
