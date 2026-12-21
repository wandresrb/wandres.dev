local id = "42"                  -- llega asi desde un archivo o desde la red

print(id + 0)                    --> 42     funciona: aritmetica
print("usuario " .. id)          --> ok     funciona: concatenacion
print(id == 42)                  --> false  falla en silencio
usuarios[id] = "ada"             --        guarda en la clave de texto
print(usuarios[42])              --> nil    la busqueda numerica no encuentra nada
