-- Capa exterior: evitar reconstruir la lista entera
lazy2 listaTareas model.filtro model.tareas

-- Capa interior: cada fila decide por su cuenta
conClave : Tarea -> ( String, Html Msg )
conClave tarea =
    ( String.fromInt tarea.id, lazy fila tarea )

-- Pasar constructores como etiquetadores: son valores estables del modulo
Html.map DesdeTabla (lazy tabla model.datos)
