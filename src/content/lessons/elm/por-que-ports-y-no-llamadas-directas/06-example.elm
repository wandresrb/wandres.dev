-- El rodeo completo, expuesto sin adornos
type Msg
    = PulsoGuardar
    | LlegoDelExterior String

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        PulsoGuardar ->
            ( model, guardar model.texto )

        LlegoDelExterior crudo ->
            -- Lo que entra es sospechoso hasta que se decodifica
            ( { model | ultimo = crudo }, Cmd.none )
