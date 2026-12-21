-- No existe null ni undefined: la ausencia es un tipo de datos
type Maybe a
    = Just a
    | Nothing

-- El compilador RECHAZA el codigo si no manejas el caso Nothing
nombreVisible : Maybe String -> String
nombreVisible entrada =
    case entrada of
        Just nombre ->
            nombre

        Nothing ->
            "invitado"
