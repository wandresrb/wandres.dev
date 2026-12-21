type alias Usuario =
    { nombre : String
    , edad : Int
    , activo : Bool
    }

-- El alias define esta funcion, sin escribirla
-- Usuario : String -> Int -> Bool -> Usuario

-- Y map2 aplica una funcion de dos argumentos a dos decodificadores
map2 : (a -> b -> valor) -> Decoder a -> Decoder b -> Decoder valor
map3 : (a -> b -> c -> valor) -> Decoder a -> Decoder b -> Decoder c -> Decoder valor
