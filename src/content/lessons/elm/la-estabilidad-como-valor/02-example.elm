-- Codigo escrito en 2019. Compila hoy sin ningun cambio.
module Contador exposing (Modelo, Msg, actualizar)

type alias Modelo =
    { cuenta : Int }

type Msg
    = Incrementar
    | Reiniciar

actualizar : Msg -> Modelo -> Modelo
actualizar msg modelo =
    case msg of
        Incrementar ->
            { modelo | cuenta = modelo.cuenta + 1 }

        Reiniciar ->
            { modelo | cuenta = 0 }
