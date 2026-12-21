type alias Model =
    { formulario : Formulario
    , problema : Maybe ErrorRegistro
    }

-- La vista decide donde y como se muestra cada causa, con el dato aun intacto
verProblema : Maybe ErrorRegistro -> Html Msg
verProblema problema =
    case problema of
        Nothing ->
            text ""

        Just (ServidorNoDisponible detalle) ->
            avisoConReintento (mensajeParaUsuario (ServidorNoDisponible detalle))

        Just error ->
            avisoEnLinea (campoAfectado error) (mensajeParaUsuario error)
