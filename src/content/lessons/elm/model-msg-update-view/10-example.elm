main : Program () Model Msg
main =
    Browser.sandbox
        { init = inicial
        , update = update
        , view = view
        }
