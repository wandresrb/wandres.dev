update : Msg -> Model -> Model
update msg model =
    case msg of
        Incrementar ->
            { model | cuenta = model.cuenta + 1 }

        Decrementar ->
            { model | cuenta = model.cuenta - 1 }

        NombreCambiado texto ->
            { model | nombre = texto }

        Reiniciar ->
            inicial
