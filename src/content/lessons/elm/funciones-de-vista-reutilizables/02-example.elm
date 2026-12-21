-- Ata la vista a una aplicacion concreta
verFiltro : Model -> Html Msg

-- Generica y sin memoria: encaja en cualquier vocabulario
verEtiqueta : String -> Html msg
verEtiqueta texto =
    span [ class "etiqueta" ] [ text texto ]

-- Emite, pero sin conocer el vocabulario de nadie
verInterruptor : Bool -> (Bool -> msg) -> Html msg
verInterruptor activo alCambiar =
    button
        [ classList [ ( "activo", activo ) ]
        , onClick (alCambiar (not activo))
        ]
        [ text
            (if activo then
                "Encendido"

             else
                "Apagado"
            )
        ]
