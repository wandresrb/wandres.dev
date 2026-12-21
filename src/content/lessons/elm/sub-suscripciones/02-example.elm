-- Que escuchas depende del estado: es estado derivado
subscriptions : Model -> Sub Msg
subscriptions model =
    case model.estado of
        EnMarcha ->
            Sub.batch
                [ Time.every 1000 Tic
                , Browser.Events.onKeyDown teclaDecodificador
                ]

        Pausado ->
            -- sin suscripciones: el reloj deja de emitir
            Sub.none
