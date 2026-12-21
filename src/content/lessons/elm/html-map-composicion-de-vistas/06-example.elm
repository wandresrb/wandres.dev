type Msg
    = MsgFila Int Fila.Msg
    | FilaEliminada Int

view : Model -> Html Msg
view model =
    ul [] (List.map filaEnvuelta model.filas)

filaEnvuelta : Fila.Model -> Html Msg
filaEnvuelta fila =
    li [] [ Html.map (MsgFila fila.id) (Fila.view fila) ]

-- Delegar al hijo correcto dentro de la coleccion
update : Msg -> Model -> Model
update msg model =
    case msg of
        MsgFila id sub ->
            { model | filas = List.map (actualizarSi id sub) model.filas }

        FilaEliminada id ->
            { model | filas = List.filter (\f -> f.id /= id) model.filas }
