-- Una sola puerta, con la operación etiquetada dentro
port haciaFuera : Json.Encode.Value -> Cmd msg

peticion : String -> Json.Encode.Value -> Json.Encode.Value
peticion etiqueta carga =
    Json.Encode.object
        [ ( "op", Json.Encode.string etiqueta )
        , ( "datos", carga )
        ]

guardar : Model -> Cmd msg
guardar model =
    haciaFuera (peticion "guardar" (codificar model))
