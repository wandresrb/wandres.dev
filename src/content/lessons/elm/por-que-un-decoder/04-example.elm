-- El plan no ejecuta nada por si mismo
usuarioDecoder : Decoder Usuario

-- Ejecutar el plan sobre un texto o sobre un valor opaco
decodeString : Decoder a -> String -> Result Error a
decodeValue  : Decoder a -> Value  -> Result Error a

-- Y el error sabe explicarse
errorToString : Error -> String
