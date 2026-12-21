type alias Model =
    { izquierdo : Contador.Model, derecho : Contador.Model }

type Msg
    = MsgIzquierdo Contador.Msg
    | MsgDerecho Contador.Msg

view : Model -> Html Msg
view model =
    div [ class "panel" ]
        [ Html.map MsgIzquierdo (Contador.view model.izquierdo)
        , Html.map MsgDerecho (Contador.view model.derecho)
        ]

update : Msg -> Model -> Model
update msg model =
    case msg of
        MsgIzquierdo sub ->
            { model | izquierdo = Contador.update sub model.izquierdo }

        MsgDerecho sub ->
            { model | derecho = Contador.update sub model.derecho }
