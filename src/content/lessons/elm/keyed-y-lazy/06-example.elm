import Html.Lazy exposing (lazy, lazy2)

view : Model -> Html Msg
view model =
    div []
        [ lazy cabecera model.usuario
        , lazy2 listaTareas model.filtro model.tareas
        , lazy pie model.version
        ]
