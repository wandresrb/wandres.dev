view : Model -> Html Msg
view model =
    div []
        [ button [ onClick Decrementar ] [ text "-" ]
        , text (String.fromInt model.cuenta)
        , button [ onClick Incrementar ] [ text "+" ]
        , input [ onInput NombreCambiado, value model.nombre ] []
        ]
