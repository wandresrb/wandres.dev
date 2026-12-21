oneOf : List (Decoder a) -> Decoder a

-- Un identificador que llega como numero o como texto
identificador : Decoder Int
identificador =
    oneOf
        [ int
        , string |> andThen textoAEntero
        ]

textoAEntero : String -> Decoder Int
textoAEntero texto =
    case String.toInt texto of
        Just n ->
            succeed n

        Nothing ->
            fail ("No es un entero valido: " ++ texto)
