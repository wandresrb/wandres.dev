-- El bucle, escrito como si fuera Elm
paso : Msg -> Estado -> Estado
paso msg estado =
    let
        ( modeloNuevo, comando ) =
            update msg estado.modelo
    in
    estado
        |> guardarModelo modeloNuevo
        |> despachar comando
        |> reconciliarSuscripciones (subscriptions modeloNuevo)
        |> marcarVistaPendiente
