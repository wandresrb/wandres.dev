local Animal = {}
Animal.__index = Animal

function Animal.new(nombre)
  return setmetatable({ nombre = nombre }, Animal)
end

function Animal:hablar()
  return self.nombre .. " hace un ruido"
end

-- herencia: la metatabla de la clase hija apunta a la clase madre
local Perro = setmetatable({}, { __index = Animal })
Perro.__index = Perro

function Perro.new(nombre)
  return setmetatable(Animal.new(nombre), Perro)
end

function Perro:hablar()
  return self.nombre .. " ladra"
end

print(Perro.new("Nube"):hablar())
