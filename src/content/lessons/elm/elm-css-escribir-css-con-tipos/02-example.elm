import Css exposing (..)
import Html.Styled exposing (button, div, text)
import Html.Styled.Attributes exposing (css)

estiloBoton : List Style
estiloBoton =
    [ padding2 (rem 0.5) (rem 1)
    , borderRadius (px 4)
    , border zero
    , backgroundColor (hex "89b4fa")
    , color (hex "11111b")
    , cursor pointer
    , hover [ backgroundColor (hex "b4befe") ]
    ]

verBoton : msg -> String -> Html.Styled.Html msg
verBoton alPulsar etiqueta =
    button [ css estiloBoton ] [ text etiqueta ]
