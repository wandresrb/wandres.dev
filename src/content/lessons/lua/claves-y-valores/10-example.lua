local x = "hola"
local y = "ho" .. "la"
local reg2 = {}
reg2[x] = 1
print(reg2[y])   --> 1   (misma cadena internada, misma clave)
