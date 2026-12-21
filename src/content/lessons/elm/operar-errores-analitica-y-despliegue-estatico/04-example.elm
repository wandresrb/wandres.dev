port telemetria : E.Value -> Cmd msg

evento : String -> List ( String, E.Value ) -> Cmd msg
evento nombre campos =
    telemetria (E.object (( "evento", E.string nombre ) :: campos))

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        ReservaConfirmada id ->
            ( { model | estado = Confirmada id }
            , evento "reserva_confirmada" [ ( "id", E.string id ) ]
            )

        DatosRecibidos (Err err) ->
            ( { model | estado = Fallo }
            , evento "decodificacion_fallida"
                [ ( "detalle", E.string (D.errorToString err) )
                , ( "pantalla", E.string (nombrePantalla model) )
                ]
            )
