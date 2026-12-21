-- Lo que describe la vista es un valor, no una accion sobre la pantalla
fila : Tarea -> Html Msg
fila tarea =
    div [ class "fila", onClick (Alterno tarea.id) ]
        [ span [ class "titulo" ] [ text tarea.titulo ]
        , boton "Borrar" (Borro tarea.id)
        ]

-- Seis formas de nodo y una comparacion distinta para cada una:
-- texto, elemento, elemento con claves, espacio de nombres, mapeado, perezoso
