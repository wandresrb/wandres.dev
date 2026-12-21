-- En Elm este tipo significa exactamente lo que dice
longitud : String -> Int
longitud texto =
    String.length texto

-- Si un valor puede faltar, el tipo LO DICE, y es otro tipo
type Maybe a
    = Just a
    | Nothing

longitudOpcional : Maybe String -> Int
longitudOpcional posible =
    case posible of
        Just texto ->
            String.length texto

        Nothing ->
            0
