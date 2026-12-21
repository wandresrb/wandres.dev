-- La clave puede no estar: envolvemos la busqueda entera
maybe : Decoder a -> Decoder (Maybe a)

-- La clave esta y admite nulo: envolvemos solo el contenido
nullable : Decoder a -> Decoder (Maybe a)

-- Dos decodificadores que NO significan lo mismo
apodoA : Decoder (Maybe String)
apodoA =
    maybe (field "apodo" string)

apodoB : Decoder (Maybe String)
apodoB =
    field "apodo" (nullable string)
