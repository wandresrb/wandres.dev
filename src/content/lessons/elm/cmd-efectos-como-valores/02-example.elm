-- La firma real, y una rama que decide pedir sin ejecutar la peticion
update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        PulsarCargar ->
            ( { model | estado = Cargando }
            , Http.get
                { url = "/api/chiste"
                , expect = Http.expectJson RecibirChiste decodChiste
                }
            )

        RecibirChiste (Ok texto) ->
            ( { model | estado = Listo texto }, Cmd.none )

        RecibirChiste (Err _) ->
            ( { model | estado = Fallo }, Cmd.none )
