update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        TextoEscrito propuesto ->
            ( { model | texto = String.toUpper propuesto }, Cmd.none )

        FormularioEnviado ->
            ( { model | enviando = True }, enviar model.texto )

        Incrementado ->
            ( { model | cuenta = model.cuenta + 1 }, Cmd.none )
