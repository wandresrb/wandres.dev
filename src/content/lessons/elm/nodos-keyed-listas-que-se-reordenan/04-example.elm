view : Model -> Html Msg
view model =
    div []
        [ barraFiltros model.filtro
        , lazy2 listaTareas model.filtro model.tareas
        ]

listaTareas : Filtro -> List Tarea -> Html Msg
listaTareas filtro tareas =
    Keyed.node "ul" [ class "lista" ] (List.map conClave (visibles filtro tareas))

conClave : Tarea -> ( String, Html Msg )
conClave tarea =
    -- Cada fila decide por su cuenta si hace falta reconstruirla
    ( String.fromInt tarea.id, lazy fila tarea )
