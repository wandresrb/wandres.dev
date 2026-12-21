local Version = {}
Version.__index = Version

local function nueva(mayor, menor, parche)
  return setmetatable({ mayor, menor, parche }, Version)
end

function Version.__eq(a, b)          -- solo se llama entre dos tablas distintas
  return a[1] == b[1] and a[2] == b[2] and a[3] == b[3]
end

function Version.__lt(a, b)
  for i = 1, 3 do
    if a[i] ~= b[i] then return a[i] < b[i] end
  end
  return false                       -- iguales: no es estrictamente menor
end

function Version.__le(a, b)          -- obligatorio desde 5.4
  return not Version.__lt(b, a)
end

local v1, v2 = nueva(1, 4, 0), nueva(1, 10, 2)
print(v1 < v2, v1 <= v2, v2 > v1)    -- true  true  true
print(nueva(2, 0, 0) == nueva(2, 0, 0))  -- true, por __eq
