import Element exposing (column, el, padding, spacing, text)
import Element.Font as Font

-- La tipografia se hereda, pero esta escrita donde empieza a valer
verPanel : List String -> Element msg
verPanel lineas =
    column
        [ Font.size 14
        , Font.color (rgb255 108 112 134)
        , spacing 8
        , padding 12
        ]
        (List.map text lineas)

-- Este titulo no puede recibir nada mas del panel que lo contenga
verTitulo : String -> Element msg
verTitulo t =
    el [ Font.size 20, Font.bold ] (text t)
