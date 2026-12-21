main : Program () Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = subscriptions
        }

init : () -> ( Model, Cmd Msg )
init _ =
    ( inicial, Cmd.none )

subscriptions : Model -> Sub Msg
subscriptions _ =
    Time.every 1000 Tic
