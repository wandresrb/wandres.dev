local recursos = setmetatable({}, { __mode = "k" })

local function abrir(nombre)
  local mt = { __gc = function(self) print("cerrando", self.nombre) end }
  local r = setmetatable({ nombre = nombre }, mt)   -- __gc ya presente: marcado
  recursos[r] = os.time()                            -- anotacion que no retiene
  return r
end
