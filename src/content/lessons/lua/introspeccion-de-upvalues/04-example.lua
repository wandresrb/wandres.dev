local function usa_globales()
  return saludo_global
end

print(debug.getupvalue(usa_globales, 1))   --> 1  _ENV  table: 0x...

local jaula = { saludo_global = "hola desde la jaula" }
debug.setupvalue(usa_globales, 1, jaula)

print(usa_globales())                      --> hola desde la jaula
