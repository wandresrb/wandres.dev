-- El coste fijo de cada nivel de anidamiento
type alias Model =
    { buscador : Buscador.Model }

type Msg
    = BuscadorMsg Buscador.Msg

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        BuscadorMsg sub ->
            let
                ( nuevo, cmd ) =
                    Buscador.update sub model.buscador
            in
            ( { model | buscador = nuevo }, Cmd.map BuscadorMsg cmd )
