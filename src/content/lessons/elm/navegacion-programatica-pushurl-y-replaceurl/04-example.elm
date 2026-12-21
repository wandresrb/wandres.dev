Nav.back : Nav.Key -> Int -> Cmd msg
Nav.forward : Nav.Key -> Int -> Cmd msg
Nav.load : String -> Cmd msg
Nav.reload : Cmd msg

update msg model =
    case msg of
        CerrarSesion ->
            -- No basta con vaciar el modelo: se recarga para no dejar rastro
            ( model, Nav.load (Route.toString Route.Inicio) )

        VolverAtras ->
            ( model, Nav.back model.key 1 )
