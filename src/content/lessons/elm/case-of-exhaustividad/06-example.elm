-- La misma funcion, ahora con el caso nuevo tratado explicitamente
mensaje : EstadoCarga -> String
mensaje estado =
    case estado of
        Inactivo ->
            "Todavia no se ha pedido nada"

        Cargando ->
            "Cargando..."

        Exito usuarios ->
            "Han llegado " ++ String.fromInt (List.length usuarios) ++ " usuarios"

        Error _ ->
            "Ha fallado la peticion"

        Cancelado ->
            "La peticion se cancelo"
