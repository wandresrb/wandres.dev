-- Objetos: los metodos viven en una tabla que hace de clase
local Punto = {}
Punto.__index = Punto

function Punto.nuevo(x, y)
  return setmetatable({ x = x, y = y }, Punto)
end

function Punto:norma()
  return math.sqrt(self.x ^ 2 + self.y ^ 2)
end

-- Modulos: require devuelve la tabla que el archivo retorno, y la cachea
local geo = require("geometria")
print(package.loaded["geometria"] == geo)   --> true

-- Entorno: las globales viven en una tabla que el programa puede sustituir
local seguro = { print = print, pairs = pairs, tostring = tostring }
-- ejecutar codigo no confiable con "seguro" como entorno lo aisla del resto
