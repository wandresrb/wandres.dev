-- Elm: la transicion completa, con su canal de salida hacia el mundo
update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Incrementar ->
            ( { model | cuenta = model.cuenta + 1 }, Cmd.none )

        PedirDato ->
            ( { model | cargando = True }, pedirHecho model.cuenta )

        DatoRecibido (Ok texto) ->
            ( { model | cargando = False, hecho = Just texto }, Cmd.none )

        DatoRecibido (Err _) ->
            ( { model | cargando = False }, Cmd.none )
