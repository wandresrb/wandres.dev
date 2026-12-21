recorrido : List Msg -> Model -> Model
recorrido mensajes modelo =
    List.foldl aplicar modelo mensajes

test "cancelar tras editar deja el formulario intacto" <|
    \_ ->
        base
            |> recorrido
                [ AbrirDialogo
                , EscribioTexto "borrador a medias"
                , CancelarDialogo
                ]
            |> Expect.equal base
