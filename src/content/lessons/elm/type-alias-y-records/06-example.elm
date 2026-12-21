-- El constructor del alias es el esqueleto del decodificador
decUsuario : Decoder Usuario
decUsuario =
    Decode.map3 Usuario
        (Decode.field "nombre" Decode.string)
        (Decode.field "edad" Decode.int)
        (Decode.field "activo" Decode.bool)
