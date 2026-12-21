-- La valvula que si existe: alojar un widget ajeno como nodo
verEditor : String -> Html Msg
verEditor contenido =
    Html.node "editor-enriquecido"
        [ Html.Attributes.attribute "contenido" contenido
        , Html.Events.on "cambio" decodCambio
        ]
        []

-- Y el dato que vuelve entra por la aduana, como cualquier otro
decodCambio : Decode.Decoder Msg
decodCambio =
    Decode.map ContenidoCambiado
        (Decode.at [ "detail", "texto" ] Decode.string)
