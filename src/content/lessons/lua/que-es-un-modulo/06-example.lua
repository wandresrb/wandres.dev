-- geometria.lua
local M = {}

function M.area_circulo(r)
  return math.pi * r * r
end

function M.area_rectangulo(base, altura)
  return base * altura
end

return M
