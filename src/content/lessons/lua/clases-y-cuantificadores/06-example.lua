local s = 'dijo "hola" y luego "adios"'
print(s:match('".*"'))     --> "hola" y luego "adios"
print(s:match('".-"'))     --> "hola"

local html = "campo: 12345 unidades"
print(html:match("%d*"))   --> cadena vacia: encaja al inicio con cero digitos
print(html:match("%d+"))   --> 12345
