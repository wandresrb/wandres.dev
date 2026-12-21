-- El gesto de Elm, reducido a su esencia: decidir devuelve una descripcion
update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        PulsarCargar ->
            -- no se ejecuta ninguna peticion aqui: se devuelve su descripcion
            ( { model | estado = Cargando }, pedirUsuario )
