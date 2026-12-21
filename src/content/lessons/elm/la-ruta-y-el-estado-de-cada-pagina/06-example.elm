update msg model =
    case ( msg, model.page ) of
        ( MsgEditor sub, Editor estadoEditor ) ->
            let
                ( nuevoEstado, cmdEditor ) =
                    Editor.update sub estadoEditor
            in
            ( { model | page = Editor nuevoEstado }
            , Cmd.map MsgEditor cmdEditor
            )

        ( MsgEditor _, _ ) ->
            ( model, Cmd.none )

        _ ->
            ( model, Cmd.none )
