Nav.pushUrl : Nav.Key -> String -> Cmd msg
Nav.replaceUrl : Nav.Key -> String -> Cmd msg

update msg model =
    case msg of
        ArticuloGuardado (Ok articulo) ->
            ( model
            , Nav.pushUrl model.key (Route.toString (Route.Articulo articulo.id))
            )

        BusquedaEscrita texto ->
            ( { model | page = Buscador texto }
            , Nav.replaceUrl model.key (Route.toString (Route.Buscar texto))
            )
