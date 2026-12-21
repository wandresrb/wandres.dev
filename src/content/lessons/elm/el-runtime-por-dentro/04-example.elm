-- Describir el efecto: update no lo ejecuta, lo devuelve
update msg model =
    case msg of
        PidioDatos ->
            ( { model | cargando = True }
            , Http.get { url = "/api/items", expect = Http.expectJson Recibio decoder }
            )

        Recibio resultado ->
            -- El resultado vuelve como un mensaje mas de la cola
            ( { model | cargando = False, items = fromResult resultado }, Cmd.none )
