-- La frontera de Elm no admite afirmaciones, solo protocolos
port enviarAlWidget : Valor -> Cmd msg
port recibirDelWidget : (Decode.Value -> msg) -> Sub msg

-- Lo que vuelve es un valor sin estructura conocida y hay que decodificarlo.
-- No existe la opcion de declarar su tipo y confiar.
