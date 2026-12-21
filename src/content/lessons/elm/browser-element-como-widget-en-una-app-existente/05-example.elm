port module Reservas exposing (main)

import Browser
import Json.Decode as D

type alias Config =
    { apiUrl : String
    , idioma : String
    , usuario : Maybe String
    }

port reservaGuardada : String -> Cmd msg

port notificacionEntrante : (D.Value -> msg) -> Sub msg

main : Program D.Value Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , subscriptions = subscriptions
        , view = view
        }
