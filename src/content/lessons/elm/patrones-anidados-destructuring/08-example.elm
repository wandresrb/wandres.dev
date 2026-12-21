-- El alias da nombre al valor completo sin renunciar a sus partes
primeroYLista : List Usuario -> String
primeroYLista lista =
    case lista of
        [] ->
            "Vacia"

        (primero :: _) as completa ->
            primero.nombre
                ++ " encabeza una lista de "
                ++ String.fromInt (List.length completa)
