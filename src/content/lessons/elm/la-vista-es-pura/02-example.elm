-- El contrato completo de la capa de presentacion
view : Model -> Html Msg

-- Todo lo que la vista sabe entra por el parametro
view model =
    div [ class "app" ]
        [ cabecera model.usuario
        , cuerpo model
        , pie model.version
        ]
