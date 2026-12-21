-- Elm: el efecto es un valor que el runtime ejecutara por ti
update : Msg -> Model -> ( Model, Cmd Msg )
update msg model =
  case msg of
    Pedir ->
      ( { model | cargando = True }, obtenerDatos )
    Recibido datos ->
      ( { model | cargando = False, datos = datos }, Cmd.none )
