-- Toda operacion que puede no dar resultado lo dice en su tipo
-- List.head    : List a -> Maybe a
-- Dict.get     : comparable -> Dict comparable v -> Maybe v
-- String.toInt : String -> Maybe Int
-- Array.get    : Int -> Array a -> Maybe a

primeraEdad : List Usuario -> Int
primeraEdad usuarios =
    usuarios
        |> List.head
        |> Maybe.map .edad
        |> Maybe.withDefault 0
