import Html.Lazy exposing (lazy, lazy2, lazy3)

view : Model -> Html Msg
view model =
    div []
        [ lazy cabecera model.usuario
        , lazy2 panelTareas model.filtro model.tareas
        , lazy pie model.version
        ]

-- Existen variantes hasta ocho argumentos: lazy, lazy2 ... lazy8
