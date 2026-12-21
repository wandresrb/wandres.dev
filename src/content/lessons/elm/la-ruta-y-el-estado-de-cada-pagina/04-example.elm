entrar : Route -> Model -> ( Model, Cmd Msg )
entrar ruta model =
    case ruta of
        Route.Inicio ->
            ( { model | page = Inicio }, Cmd.none )

        Route.Articulos ->
            ( { model | page = Articulos Cargando }
            , Api.pedirArticulos RecibidosArticulos
            )

        Route.Articulo id ->
            ( { model | page = Detalle id Cargando }
            , Api.pedirArticulo id RecibidoArticulo
            )

        Route.NoEncontrado ->
            ( { model | page = NoEncontrado }, Cmd.none )

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        CambioDeUrl url ->
            entrar (Route.parse url) model

        _ ->
            ( model, Cmd.none )
