type Estado
    = Inicial
    | Cargando
    | Listo String
    | Fallo

type Msg
    = Pedir
    | Recibido (Result Http.Error String)

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Pedir ->
            -- update NO hace la peticion: devuelve un DATO que la describe
            ( { model | estado = Cargando }
            , Http.get
                { url = "/api/frase"
                , expect = Http.expectString Recibido
                }
            )

        Recibido (Ok texto) ->
            ( { model | estado = Listo texto }, Cmd.none )

        Recibido (Err _) ->
            ( { model | estado = Fallo }, Cmd.none )
