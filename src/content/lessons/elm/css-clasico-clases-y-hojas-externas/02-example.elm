import Html exposing (button, div, text)
import Html.Attributes exposing (class, classList, style)

verBoton : Bool -> Html msg
verBoton activo =
    button
        [ classList
            [ ( "boton", True )
            , ( "boton--activo", activo )
            , ( "boton--inactivo", not activo )
            ]
        ]
        [ text "Guardar" ]

verAviso : Html msg
verAviso =
    div
        [ class "aviso"
        , style "padding" "1rem"
        , style "border-left" "3px solid tomato"
        ]
        [ text "Revisa los datos" ]
