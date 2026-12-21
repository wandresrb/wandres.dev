-- La ausencia no informa; el fallo si
type Result error valor
    = Ok valor
    | Err error

-- Un decodificador es la unica aduana por la que entra el exterior
leerEdad : String -> String
leerEdad crudo =
    case Decode.decodeString (Decode.field "edad" Decode.int) crudo of
        Ok edad ->
            "Edad: " ++ String.fromInt edad

        Err _ ->
            "JSON invalido"
