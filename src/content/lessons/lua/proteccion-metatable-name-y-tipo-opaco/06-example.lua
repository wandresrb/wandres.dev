local Pila = {}
local privado = setmetatable({}, { __mode = "k" })   -- claves debiles: no retiene
local metodos = {}

local mt = {
  __index    = metodos,
  __newindex = function() error("Pila es de solo lectura", 2) end,
  __len      = function(self) return #privado[self] end,
  __tostring = function(self) return "Pila con " .. #privado[self] .. " elementos" end,
  __name     = "Pila",
  __metatable = "Pila",
}

function Pila.nueva()
  local asa = setmetatable({}, mt)
  privado[asa] = {}                   -- el estado vive fuera del objeto visible
  return asa
end

function metodos:apilar(v)
  local d = privado[self] or error("no es una Pila", 2)
  d[#d + 1] = v
  return self
end

function metodos:desapilar()
  local d = privado[self] or error("no es una Pila", 2)
  local v = d[#d]
  d[#d] = nil
  return v
end

local p = Pila.nueva()
p:apilar(1):apilar(2)
print(p, #p, p:desapilar())          -- Pila con 2 elementos   2   2
print(next(p))                       -- nil: el asa esta vacia por dentro
print(pcall(function() p.x = 1 end)) -- false  Pila es de solo lectura
