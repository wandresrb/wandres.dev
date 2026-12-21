-- Toda la biblioteca cabe en una firma repetida
div    : List (Attribute msg) -> List (Html msg) -> Html msg
button : List (Attribute msg) -> List (Html msg) -> Html msg
ul     : List (Attribute msg) -> List (Html msg) -> Html msg
text   : String -> Html msg

-- Anidar el documento es anidar llamadas
tarjeta : String -> String -> Html msg
tarjeta titulo cuerpo =
    div [ class "tarjeta", id "principal" ]
        [ h2 [ class "titulo" ] [ text titulo ]
        , p [] [ text cuerpo ]
        ]
