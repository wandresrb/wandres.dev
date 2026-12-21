local anotaciones = setmetatable({}, { __mode = "k" })
local cache       = setmetatable({}, { __mode = "v" })

local mt = { __gc = function(self)
  print(anotaciones[self])     -- SI esta disponible: clave debil aun no limpiada
  print(cache.ultimo == self)  -- false: el valor debil ya se limpio
end }

local obj = setmetatable({}, mt)
anotaciones[obj] = "creado en el arranque"
cache.ultimo = obj
obj = nil
collectgarbage("collect")
