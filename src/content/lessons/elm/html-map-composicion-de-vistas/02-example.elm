Html.map : (a -> b) -> Html a -> Html b

-- El modulo hijo no sabe nada del padre
module Contador exposing (Model, Msg, update, view)

type Msg
    = Mas
    | Menos

view : Model -> Html Msg
view model =
    div [ class "contador" ]
        [ button [ onClick Menos ] [ text "-" ]
        , span [] [ text (String.fromInt model.valor) ]
        , button [ onClick Mas ] [ text "+" ]
        ]
