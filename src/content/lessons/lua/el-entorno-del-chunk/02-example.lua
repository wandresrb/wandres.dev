local mundo = { print = print }
local f = load("print(saludo)", "=prueba", "t", mundo)

print(debug.getupvalue(f, 1))   --> _ENV   table: 0x...
mundo.saludo = "hola"
f()                             --> hola

saludo = "adios"                -- global del anfitrion
f()                             --> hola   el chunk no lo ve
