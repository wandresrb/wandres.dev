-- El ultimo elemento es el retorno; los anteriores, entradas
edadEnMeses : Int -> Int
edadEnMeses anios =
    anios * 12

nombreCompleto : String -> String -> String
nombreCompleto nombre apellido =
    nombre ++ " " ++ apellido

esMayor : Int -> { a | edad : Int } -> Bool
esMayor limite persona =
    persona.edad > limite
