usuarioDecoder : Decoder Usuario
usuarioDecoder =
    map3 Usuario
        (field "nombre" string)
        (field "edad" int)
        (field "activo" bool)
