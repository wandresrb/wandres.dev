-- Variantes que deciden junto al mensaje
stopPropagationOn : String -> Decoder ( msg, Bool ) -> Attribute msg
preventDefaultOn  : String -> Decoder ( msg, Bool ) -> Attribute msg

-- Leer el valor del campo sin usar onInput
onCambio : (String -> msg) -> Attribute msg
onCambio aMensaje =
    on "change" (Decode.map aMensaje (Decode.at [ "target", "value" ] Decode.string))
