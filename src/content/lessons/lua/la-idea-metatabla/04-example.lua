local Vector = {}
Vector.__index = Vector

function Vector.nuevo(x, y)
  return setmetatable({x = x, y = y}, Vector)   -- crea y describe a la vez
end

function Vector.__add(a, b)
  return Vector.nuevo(a.x + b.x, a.y + b.y)
end

function Vector.__tostring(v)
  return string.format("Vector<%g, %g>", v.x, v.y)
end

function Vector:norma()
  return math.sqrt(self.x^2 + self.y^2)
end

local v = Vector.nuevo(3, 4) + Vector.nuevo(1, 1)
print(v, v:norma())             --> Vector<4, 5>  6.4031242374328
