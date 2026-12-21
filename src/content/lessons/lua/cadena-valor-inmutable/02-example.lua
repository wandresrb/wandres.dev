local s = "hola"
local t = s          -- t y s designan el mismo valor
s = s .. " mundo"    -- no muta nada: crea otra cadena y la asigna a s

print(t)             --> hola
print(s)             --> hola mundo
