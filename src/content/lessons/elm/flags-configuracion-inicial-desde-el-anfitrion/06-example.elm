type alias Config =
    { api : String, idioma : String, ahora : Int }

decodificador : Json.Decode.Decoder Config
decodificador =
    Json.Decode.map3 Config
        (Json.Decode.field "api" Json.Decode.string)
        (Json.Decode.field "idioma" Json.Decode.string)
        (Json.Decode.field "ahora" Json.Decode.int)

init : Json.Decode.Value -> ( Model, Cmd Msg )
init crudo =
    case Json.Decode.decodeValue decodificador crudo of
        Ok config ->
            ( arranqueNormal config, cargarDatos config.api )

        Err error ->
            -- Arranque degradado: la aplicación existe y explica qué pasó
            ( arranqueDegradado (Json.Decode.errorToString error), Cmd.none )
