local ini, fin, clave, valor = ("ancho=120"):find("(%w+)=(%w+)")
print(ini, fin, clave, valor)        --> 1   9   ancho   120

-- el desliz: aqui clave recibe la posicion inicial, no el texto
local clave_mal = ("ancho=120"):find("(%w+)=")
print(clave_mal)                     --> 1
