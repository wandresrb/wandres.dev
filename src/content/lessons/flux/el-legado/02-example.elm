-- la funcion update de Elm: pura, sin efectos, total
update : Msg -> Model -> Model
update msg model =
    case msg of
        Incrementar ->
            model + 1
        Decrementar ->
            model - 1
