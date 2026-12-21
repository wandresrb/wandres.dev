-- El modelo guarda hechos; la vista calcula consecuencias
type alias Model =
    { tareas : List Tarea, filtro : Filtro }

visibles : Filtro -> List Tarea -> List Tarea
visibles filtro tareas =
    case filtro of
        Todas ->
            tareas

        Pendientes ->
            List.filter (not << .hecha) tareas

        Hechas ->
            List.filter .hecha tareas

view : Model -> Html Msg
view model =
    listaTareas (visibles model.filtro model.tareas)
