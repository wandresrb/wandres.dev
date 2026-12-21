entrar : Route -> Model -> ( Model, Cmd Msg )
entrar ruta model =
    case ( ruta, model.sesion ) of
        ( Route.Panel, Anonimo ) ->
            ( model
            , Nav.replaceUrl model.key (Route.toString (Route.Acceso ruta))
            )

        ( Route.Panel, Autenticado usuario ) ->
            ( { model | page = Panel usuario }, Cmd.none )

        _ ->
            ( model, Cmd.none )
