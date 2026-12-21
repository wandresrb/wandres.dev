onClick  : msg -> Attribute msg
onInput  : (String -> msg) -> Attribute msg
onSubmit : msg -> Attribute msg

type Msg
    = Incrementado
    | TextoEscrito String
    | FormularioEnviado

view : Model -> Html Msg
view model =
    Html.form [ onSubmit FormularioEnviado ]
        [ input [ value model.texto, onInput TextoEscrito ] []
        , button [ onClick Incrementado ] [ text "Sumar" ]
        ]
