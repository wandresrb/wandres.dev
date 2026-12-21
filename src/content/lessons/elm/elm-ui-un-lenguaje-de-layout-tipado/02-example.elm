import Element exposing (Element, column, el, fill, padding, row, spacing, text, width)

verFicha : Persona -> Element msg
verFicha persona =
    row
        [ width fill
        , spacing 16
        , padding 12
        ]
        [ el [] (text persona.nombre)
        , column
            [ spacing 4
            , width fill
            ]
            [ text persona.cargo
            , text persona.correo
            ]
        ]
