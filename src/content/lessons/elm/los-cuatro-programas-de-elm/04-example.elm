-- Un sandbox: ni banderas, ni efectos, ni titulo, ni URL
main : Program () Model Msg
main =
    Browser.sandbox { init = inicial, update = update, view = view }

-- Un element: acepta banderas y habla con el mundo
main : Program Config Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , subscriptions = subscriptions
        , view = view
        }
