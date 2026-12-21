-- MAL: una metatabla por instancia
local function punto_malo(x, y)
  return setmetatable({x = x, y = y}, {__add = suma, __tostring = texto})
end

-- BIEN: una metatabla para todos
local META = {__add = suma, __tostring = texto}
local function punto(x, y)
  return setmetatable({x = x, y = y}, META)
end
