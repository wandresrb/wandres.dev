local s = "programacion"
print(#s)                 --> 12
print(s:sub(1, 4))        --> prog
print(s:sub(-4))          --> cion
print(s:sub(-6, -3))      --> maci
print(s:sub(5, 100))      --> ramacion   (recorta, no falla)
print(s:sub(9, 3))        --> cadena vacia
