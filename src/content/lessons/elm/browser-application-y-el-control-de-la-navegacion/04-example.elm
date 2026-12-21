init : () -> Url -> Nav.Key -> ( Model, Cmd Msg )
init _ url key =
    ( { key = key, ruta = Route.parse url }, Cmd.none )

main : Program () Model Msg
main =
    Browser.application
        { init = init
        , update = update
        , subscriptions = \_ -> Sub.none
        , view = view
        , onUrlRequest = ClicEnEnlace
        , onUrlChange = CambioDeUrl
        }
