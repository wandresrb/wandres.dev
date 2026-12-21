import Element exposing (fill, fillPortion, height, maximum, px, width)

-- Barra lateral fija y contenido elastico
verPagina : Element msg -> Element msg -> Element msg
verPagina lateral principal =
    row
        [ width fill
        , height fill
        , spacing 24
        ]
        [ el [ width (px 240), height fill ] lateral
        , el [ width (fill |> maximum 900), height fill ] principal
        ]

-- Reparto proporcional entre tres columnas
verTercios : List (Element msg) -> Element msg
verTercios partes =
    row [ width fill, spacing 12 ]
        (List.map (\p -> el [ width (fillPortion 1) ] p) partes)
