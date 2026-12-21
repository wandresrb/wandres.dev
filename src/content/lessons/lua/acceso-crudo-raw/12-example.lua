local Base = {saludar = function() return "hola" end}
local Derivada = setmetatable({}, {__index = Base})

print(Derivada.saludar)              --> function: 0x...  hereda
print(rawget(Derivada, "saludar"))   --> nil              no es suya
