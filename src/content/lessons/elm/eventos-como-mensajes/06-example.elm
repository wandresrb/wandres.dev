-- El mecanismo general: nombre del evento mas decodificador
on : String -> Decoder msg -> Attribute msg

-- Un evento propio: pulsar Enter dentro de un campo
onEnter : msg -> Attribute msg
onEnter mensaje =
    on "keydown"
        (Decode.field "key" Decode.string
            |> Decode.andThen
                (\tecla ->
                    if tecla == "Enter" then
                        Decode.succeed mensaje

                    else
                        Decode.fail "otra tecla"
                )
        )
