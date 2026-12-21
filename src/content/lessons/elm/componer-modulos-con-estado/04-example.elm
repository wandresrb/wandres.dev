type alias Model =
    { izquierdo : Buscador.Model, derecho : Buscador.Model }

type Msg
    = Izquierdo Buscador.Msg
    | Derecho Buscador.Msg

update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
    case msg of
        Izquierdo sub ->
            let
                ( nuevo, cmd ) =
                    Buscador.update sub model.izquierdo
            in
            ( { model | izquierdo = nuevo }, Cmd.map Izquierdo cmd )

        Derecho sub ->
            let
                ( nuevo, cmd ) =
                    Buscador.update sub model.derecho
            in
            ( { model | derecho = nuevo }, Cmd.map Derecho cmd )

view : Model -> Html Msg
view model =
    div []
        [ Html.map Izquierdo (Buscador.view model.izquierdo)
        , Html.map Derecho (Buscador.view model.derecho)
        ]
