-- correcto en 5.3 en adelante, error de sintaxis en LuaJIT y en 5.1
local mascara = valor & 0xFF
-- correcto en LuaJIT y en 5.1, inexistente en 5.4
local mascara = require("bit").band(valor, 0xFF)
