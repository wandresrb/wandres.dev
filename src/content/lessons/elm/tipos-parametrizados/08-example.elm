-- Un boton generico: sirve para cualquier aplicacion
boton : String -> msg -> Html msg
boton texto alPulsar =
    button [ onClick alPulsar ] [ text texto ]

-- Traducir los mensajes de un submodulo al del padre
Html.map : (a -> b) -> Html a -> Html b
Cmd.map : (a -> b) -> Cmd a -> Cmd b
