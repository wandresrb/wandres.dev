type Respuesta
    = Pendiente
    | Terminada (Result String (List Usuario))

resumen : Respuesta -> String
resumen respuesta =
    case respuesta of
        Pendiente ->
            "Esperando"

        Terminada (Err motivo) ->
            "Fallo: " ++ motivo

        Terminada (Ok []) ->
            "Sin resultados"

        Terminada (Ok (primero :: _)) ->
            "El primero es " ++ primero.nombre
