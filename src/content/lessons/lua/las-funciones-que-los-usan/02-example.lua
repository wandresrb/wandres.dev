local s = "error 404 en /api/usuarios"

print(s:find("%d+"))                 --> 7   9
print(s:find("%d+", 10))             --> nil
print(s:find("(%d)(%d%d)"))          --> 7   9   4   04
print(s:find("/api", 1, true))       --> 14  17   (busqueda literal, sin motor)
print(s:match("%d+"))                --> 404
print(s:match("en (%S+)"))           --> /api/usuarios
