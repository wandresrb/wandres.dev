port module Externo exposing (main)

import Json.Decode

-- Recibe el constructor, devuelve la escucha ya tipada
port desdeFuera : (Json.Decode.Value -> msg) -> Sub msg

-- Al usarlo, el msg genérico se instancia con el tuyo
subscriptions : Model -> Sub Msg
subscriptions model =
    if model.conectado then
        desdeFuera LlegoDelExterior

    else
        Sub.none
