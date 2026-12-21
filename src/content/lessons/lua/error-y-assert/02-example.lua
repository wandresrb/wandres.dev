local function fallar(v) error(v) end

print(select(2, pcall(fallar, "texto")))      --> archivo.lua:1: texto
print(select(2, pcall(fallar, 42)))           --> 42
print(select(2, pcall(fallar, { c = "E" })))  --> table: 0x...
