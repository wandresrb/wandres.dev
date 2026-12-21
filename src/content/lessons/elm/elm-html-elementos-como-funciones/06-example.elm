-- Generico: sirve para cualquier vocabulario de mensajes
separador : Html msg
separador =
    hr [ class "separador" ] []

-- Inerte por tipo: nunca podra emitir nada
aviso : String -> Html Never
aviso texto =
    p [ class "aviso" ] [ text texto ]

-- Concreto: emite el vocabulario de esta aplicacion
vista : Model -> Html Msg
vista model =
    div [] [ separador, Html.map never (aviso "solo lectura") ]
