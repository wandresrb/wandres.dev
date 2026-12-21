port guardarEstado : Json.Encode.Value -> Cmd msg

codificar : Model -> Json.Encode.Value
codificar model =
    Json.Encode.object
        [ ( "tema", Json.Encode.string model.tema )
        , ( "volumen", Json.Encode.int model.volumen )
        ]

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        CambioTema nuevo ->
            let
                siguiente =
                    { model | tema = nuevo }
            in
            -- El modelo nuevo se persiste, no el viejo
            ( siguiente, guardarEstado (codificar siguiente) )

        Silenciar ->
            ( { model | volumen = 0 }, Cmd.none )
