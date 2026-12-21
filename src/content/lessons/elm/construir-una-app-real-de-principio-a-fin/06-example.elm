main : Program Json.Decode.Value Model Msg
main =
    Browser.application
        { init = init
        , update = update
        , subscriptions = subscriptions
        , view = view
        , onUrlRequest = PidioNavegar
        , onUrlChange = CambioLaUrl
        }

init : Json.Decode.Value -> Url -> Nav.Key -> ( Model, Cmd Msg )
init banderas url clave =
    case Json.Decode.decodeValue decodificarBanderas banderas of
        Ok config ->
            arrancar config url clave

        Err _ ->
            ( arranqueDegradado clave, Cmd.none )
