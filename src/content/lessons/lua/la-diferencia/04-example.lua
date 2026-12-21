-- lo que Lua hace y una regex clasica no: recortar delimitadores anidados
print(("f(a, g(b, c), d)"):match("%b()"))    --> (a, g(b, c), d)

-- lo que una regex hace y Lua no: elegir entre dos alternativas
print(("perro"):match("gato|perro"))         --> nil, la barra no es alternancia
