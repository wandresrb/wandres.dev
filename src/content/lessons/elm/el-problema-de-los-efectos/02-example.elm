-- La forma con la que se suele presentar TEA por primera vez
update : Msg -> Model -> Model
update msg model =
    case msg of
        Incrementar ->
            { model | conteo = model.conteo + 1 }

        Reiniciar ->
            { model | conteo = 0 }
