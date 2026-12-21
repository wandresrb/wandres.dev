local function crea() return function() end end

local f, g = crea(), crea()
print(f == g)         --> false, dos objetos distintos
print(type(f))        --> function, no hay un tipo closure aparte

local registro = {}
registro[f], registro[g] = true, true   -- dos entradas, no una
