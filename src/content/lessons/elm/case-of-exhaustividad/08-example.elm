-- Comodo hoy: cubre lo que queda sin nombrarlo
esFinal : EstadoCarga -> Bool
esFinal estado =
    case estado of
        Exito _ ->
            True

        _ ->
            False
