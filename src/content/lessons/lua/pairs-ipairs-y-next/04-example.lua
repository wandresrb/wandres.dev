local t = { a = 1, b = 2 }
print(next(t))            -- primer par, en el orden que decida la tabla
print(next(t, "a"))       -- el par que sigue a la clave a
print(next({}))           -- nil, la tabla vacia no tiene primer par
