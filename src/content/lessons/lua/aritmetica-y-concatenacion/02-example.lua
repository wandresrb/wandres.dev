local Vec = {}
Vec.__index = Vec

local function nuevo(x, y)
  return setmetatable({ x = x, y = y }, Vec)
end

local function esVec(v)
  return getmetatable(v) == Vec
end

function Vec.__add(a, b)
  if not (esVec(a) and esVec(b)) then
    error("solo se suman vectores entre si", 2)
  end
  return nuevo(a.x + b.x, a.y + b.y)
end

function Vec.__unm(v)                 -- Lua pasa v dos veces; usamos el primero
  return nuevo(-v.x, -v.y)
end

function Vec.__mul(a, b)              -- escalar por vector o vector por escalar
  if type(a) == "number" then a, b = b, a end
  if not (esVec(a) and type(b) == "number") then
    error("el producto admite un vector y un escalar", 2)
  end
  return nuevo(a.x * b, a.y * b)
end

function Vec.__concat(a, b)
  return tostring(a) .. tostring(b)
end

function Vec.__tostring(v)
  return string.format("vec[%g, %g]", v.x, v.y)
end

local v = nuevo(1, 2)
print(v + nuevo(3, 4))   -- vec[4, 6]
print(2 * v)             -- vec[2, 4]  el escalar viene primero
print(v * 2)             -- vec[2, 4]  y aqui viene segundo
print(-v)                -- vec[-1, -2]
