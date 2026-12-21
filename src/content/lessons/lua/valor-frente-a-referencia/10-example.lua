local Punto = {}
Punto.__eq = function(a, b) return a.x == b.x and a.y == b.y end

local p = setmetatable({ x = 1, y = 2 }, Punto)
local q = setmetatable({ x = 1, y = 2 }, Punto)
print(p == q)          --> true, lo decidio el metametodo
print(rawequal(p, q))  --> false, la identidad real no cambio
