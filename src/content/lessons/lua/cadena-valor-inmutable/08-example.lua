local Ruta = {}
Ruta.__index = Ruta
Ruta.__concat = function(a, b)
  local ta = type(a) == "table" and a.valor or a
  local tb = type(b) == "table" and b.valor or b
  return setmetatable({valor = ta .. "/" .. tb}, Ruta)
end
Ruta.__tostring = function(r) return r.valor end

local raiz = setmetatable({valor = "/srv"}, Ruta)
print(tostring(raiz .. "www" .. "index.html"))   --> /srv/www/index.html
