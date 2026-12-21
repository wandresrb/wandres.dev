import Html.Keyed as Keyed

listaTareas : List Tarea -> Html Msg
listaTareas tareas =
    Keyed.node "ul" [ class "lista" ] (List.map conClave tareas)

conClave : Tarea -> ( String, Html Msg )
conClave tarea =
    ( String.fromInt tarea.id, fila tarea )

-- La clave debe ser estable y unica dentro del contenedor
-- Sirve: un identificador del dominio
-- No sirve: la posicion, porque cambia al ordenar o filtrar
