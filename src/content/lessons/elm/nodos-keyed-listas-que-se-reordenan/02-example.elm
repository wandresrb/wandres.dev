import Html.Keyed as Keyed

listaTareas : Filtro -> List Tarea -> Html Msg
listaTareas filtro tareas =
    Keyed.node "ul" [ class "lista" ] (List.map conClave (visibles filtro tareas))

conClave : Tarea -> ( String, Html Msg )
conClave tarea =
    ( String.fromInt tarea.id, fila tarea )

-- Atajos para los contenedores habituales
-- Keyed.ul : List (Attribute msg) -> List ( String, Html msg ) -> Html msg
-- Keyed.ol : List (Attribute msg) -> List ( String, Html msg ) -> Html msg
