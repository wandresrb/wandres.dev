-- Construida a mano, campo a campo
local geometria = {}
geometria.area = function(r) return math.pi * r * r end
geometria.perimetro = function(r) return 2 * math.pi * r end

-- El azucar con punto: mismo resultado
function geometria.diametro(r) return 2 * r end

-- Tambien en el constructor de tabla, todo de una vez
local vector = {
  cero  = function() return 0, 0 end,
  sumar = function(ax, ay, bx, by) return ax + bx, ay + by end,
}

-- Y anidado a cualquier profundidad
local app = { util = { texto = {} } }
function app.util.texto.recortar(s) return (s:gsub("^%s+", "")) end

-- La tabla no sabe que contiene funciones: son campos como cualquier otro
for clave, valor in pairs(geometria) do
  print(clave, type(valor))
end
