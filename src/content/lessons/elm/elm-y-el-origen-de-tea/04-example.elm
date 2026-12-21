-- Elm actual: el tiempo entra como Msg discretos, no como una Signal continua
subscriptions : Model -> Sub Msg
subscriptions _ =
    Time.every 1000 Tic
