-- El resultado de un efecto entra por la misma puerta que un clic
type Msg
    = PulsarCargar
    | RecibirChiste (Result Http.Error String)

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        PulsarCargar ->
            ( { model | estado = Cargando }, pedirChiste )

        RecibirChiste (Ok texto) ->
            ( { model | estado = Listo texto }, Cmd.none )

        RecibirChiste (Err causa) ->
            ( { model | estado = Fallo (explicar causa) }, Cmd.none )
