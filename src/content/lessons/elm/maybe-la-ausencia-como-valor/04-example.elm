saludar : Maybe String -> String
saludar posibleNombre =
    case posibleNombre of
        Just nombre ->
            "Hola, " ++ nombre

        Nothing ->
            "Hola, visitante"
