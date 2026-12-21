-- Browser.element cablea las cuatro piezas puras al runtime
main : Program () Model Msg
main =
    Browser.element
        { init = init                 -- () -> ( Model, Cmd Msg )
        , update = update             -- Msg -> Model -> ( Model, Cmd Msg )
        , view = view                 -- Model -> Html Msg
        , subscriptions = subscriptions  -- Model -> Sub Msg
        }
