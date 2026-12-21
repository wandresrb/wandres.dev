type UrlRequest
    = Internal Url
    | External String

type Msg
    = ClicEnEnlace Browser.UrlRequest
    | CambioDeUrl Url

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        ClicEnEnlace peticion ->
            case peticion of
                Browser.Internal url ->
                    ( model, Nav.pushUrl model.key (Url.toString url) )

                Browser.External destino ->
                    ( model, Nav.load destino )

        CambioDeUrl url ->
            ( { model | ruta = Route.parse url }, Cmd.none )
