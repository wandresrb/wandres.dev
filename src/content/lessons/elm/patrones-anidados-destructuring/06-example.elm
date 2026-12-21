-- Destructuring en el argumento: entra un record, salen sus campos
saludo : { a | nombre : String, edad : Int } -> String
saludo { nombre, edad } =
    nombre ++ " tiene " ++ String.fromInt edad

-- Destructuring en let, con tuplas y con alias
distancia : ( Float, Float ) -> ( Float, Float ) -> Float
distancia origen destino =
    let
        ( x1, y1 ) =
            origen

        ( x2, y2 ) =
            destino
    in
    sqrt ((x2 - x1) ^ 2 + (y2 - y1) ^ 2)
