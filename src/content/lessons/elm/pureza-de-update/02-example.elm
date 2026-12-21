-- Una funcion matematica: (Msg, Model) determina el Model, y nada mas
update : Msg -> Model -> Model
update msg model =
    case msg of
        Incrementar ->
            { model | cuenta = model.cuenta + 1 }

        Reiniciar ->
            { model | cuenta = 0 }
