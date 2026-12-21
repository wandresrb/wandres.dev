type EstadoCarga
    = Inactivo
    | Cargando
    | Exito (List Usuario)
    | Error Http.Error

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
