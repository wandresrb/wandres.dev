module Buscador exposing (Model, Msg, init, update, view, subscriptions)

type Model
    = Model { texto : String, resultados : List Ficha, cargando : Bool }

type Msg
    = Escribio String
    | LlegoRespuesta (Result Http.Error (List Ficha))

init : ( Model, Cmd Msg )
init =
    ( Model { texto = "", resultados = [], cargando = False }, Cmd.none )

update : Msg -> Model -> ( Model, Cmd Msg )
update msg (Model estado) =
    case msg of
        Escribio nuevo ->
            ( Model { estado | texto = nuevo, cargando = True }, pedir nuevo )

        LlegoRespuesta resultado ->
            ( Model { estado | resultados = fichas resultado, cargando = False }, Cmd.none )
