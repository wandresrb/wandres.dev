print(1 .. 2)                     --> "12"  (coercion silenciosa)
print(type(1 .. 2))               --> string
print(0.1 + 0.2 .. "")            --> "0.3" con la precision por defecto

-- El espacio antes de los dos puntos no es opcional tras un numero:
-- 1..2 seria un numero mal formado para el analizador lexico.
