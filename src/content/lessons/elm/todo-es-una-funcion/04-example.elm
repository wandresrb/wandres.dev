-- Yuxtaposicion: la funcion, un espacio, y sus argumentos
doble 21               -- 42
max 3 7                -- 7
String.repeat 3 "ab"   -- "ababab"

-- Los parentesis agrupan; jamas llaman
sqrt 16 + 9            -- 13 : primero sqrt 16, despues la suma
sqrt (16 + 9)          -- 5  : primero la suma, despues sqrt

-- La aplicacion liga mas fuerte que cualquier operador del lenguaje
List.length lista + 1  -- equivale a (List.length lista) + 1
