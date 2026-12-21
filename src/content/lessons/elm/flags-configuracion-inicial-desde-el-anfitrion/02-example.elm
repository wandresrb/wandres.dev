-- Sin configuración externa: el parámetro es la unidad
main : Program () Model Msg
main =
    Browser.element
        { init = \_ -> ( modeloInicial, Cmd.none )
        , update = update
        , view = view
        , subscriptions = subscriptions
        }

-- Con flags: el tipo del programa declara qué espera de fuera
main : Program Json.Decode.Value Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = subscriptions
        }
