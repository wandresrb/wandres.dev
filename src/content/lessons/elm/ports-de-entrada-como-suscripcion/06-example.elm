type Msg
    = LlegoDelExterior Json.Decode.Value

type alias Aviso =
    { titulo : String, urgente : Bool }

decodificador : Json.Decode.Decoder Aviso
decodificador =
    Json.Decode.map2 Aviso
        (Json.Decode.field "titulo" Json.Decode.string)
        (Json.Decode.field "urgente" Json.Decode.bool)

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        LlegoDelExterior crudo ->
            case Json.Decode.decodeValue decodificador crudo of
                Ok aviso ->
                    ( { model | avisos = aviso :: model.avisos }, Cmd.none )

                Err error ->
                    -- El anfitrión incumplió el contrato: es un caso del dominio
                    ( { model | ultimoFallo = Just (Json.Decode.errorToString error) }
                    , Cmd.none
                    )
