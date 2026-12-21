-- Repetir es transformar una lista en otra
listaTareas : List Tarea -> Html Msg
listaTareas tareas =
    ul [ class "lista" ] (List.map fila tareas)

fila : Tarea -> Html Msg
fila tarea =
    li [ classList [ ( "hecha", tarea.hecha ) ] ]
        [ text tarea.texto ]

-- Con indice, cuando la posicion importa
listaNumerada : List String -> Html Msg
listaNumerada items =
    ol [] (List.indexedMap conNumero items)

conNumero : Int -> String -> Html Msg
conNumero indice texto =
    li [] [ text (String.fromInt (indice + 1) ++ ". " ++ texto) ]
