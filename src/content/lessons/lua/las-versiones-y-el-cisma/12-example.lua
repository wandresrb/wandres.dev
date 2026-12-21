local es_jit = type(jit) == "table"
local tiene_enteros = math.type ~= nil        -- 5.3 en adelante

local bits
if tiene_enteros then
  bits = load("return function(a, b) return a & b end")()
else
  bits = require("bit").band                  -- LuaJIT y 5.1 con biblioteca
end
