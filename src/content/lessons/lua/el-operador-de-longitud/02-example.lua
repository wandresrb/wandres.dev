local t = {}
t[1] = "a"
t[2] = "b"
t[4] = "d"           -- agujero en la posicion 3

-- Fronteras validas: 2 (porque t[3] es nil) y 4 (porque t[5] es nil).
-- El operador puede devolver cualquiera de las dos, y la eleccion
-- depende de como se construyo la tabla, no de las claves que contiene.
print(#t)
