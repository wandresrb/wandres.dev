-- Las cuatro puertas devuelven lo mismo: algo sin garantias
decodeString : Decoder a -> String -> Result Error a

-- Y el resultado se examina siempre, sin excepciones
leerIndicadores : Value -> Configuracion
leerIndicadores crudos =
    case decodeValue configuracionDecoder crudos of
        Ok configuracion ->
            configuracion

        Err _ ->
            configuracionPorDefecto
