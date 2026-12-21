-- Salida uno: el widget externo vive dentro de una etiqueta propia
verEditor : String -> Html Msg
verEditor contenido =
    node "editor-enriquecido"
        [ attribute "valor" contenido
        , on "cambio" (Decode.map Cambio decodificarValor)
        ]
        []
