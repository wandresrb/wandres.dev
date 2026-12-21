type Efecto
    = Ninguno
    | GuardarBorrador String
    | PedirUsuario Int
    | Navegar String

update : Msg -> Model -> ( Model, Efecto )
update msg modelo =
    case msg of
        EscribioTexto texto ->
            if String.length texto > 20 then
                ( { modelo | borrador = texto }, GuardarBorrador texto )

            else
                ( { modelo | borrador = texto }, Ninguno )

        PulsoGuardar ->
            ( { modelo | guardando = True }, GuardarBorrador modelo.borrador )

-- En la prueba, el efecto ya es un valor comparable
test "un borrador largo se guarda solo" <|
    \_ ->
        update (EscribioTexto (String.repeat 30 "a")) base
            |> Tuple.second
            |> Expect.equal (GuardarBorrador (String.repeat 30 "a"))
