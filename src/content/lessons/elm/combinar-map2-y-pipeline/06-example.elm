map : (a -> valor) -> Decoder a -> Decoder valor

-- Envoltorios del dominio: dos cadenas que ya no son intercambiables
type Correo
    = Correo String

type Nombre
    = Nombre String

correoDecoder : Decoder Correo
correoDecoder =
    map Correo (field "correo" string)
