-- deteccion defensiva, valida en 5.1, LuaJIT, 5.3 y 5.4
local function es_entero(x)
  if math.type then return math.type(x) == "integer" end
  return type(x) == "number" and x % 1 == 0
end
