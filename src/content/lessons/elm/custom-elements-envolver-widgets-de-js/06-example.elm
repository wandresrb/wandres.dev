vistaGrafica : Model -> Html Msg
vistaGrafica model =
    Html.node "grafica-lineas"
        [ property "series" (codificarSeries model.series)
        , property "opciones" (codificarOpciones model.opciones)
        , Html.Events.on "punto-elegido" decodificadorPunto
        ]
        []
