-- El decoder es codigo que se ejecuta y puede fallar de forma explicita
decodificarUsuario : Decoder Usuario
decodificarUsuario =
    Decode.map2 Usuario
        (Decode.field "id" Decode.int)
        (Decode.at [ "perfil", "nombre" ] Decode.string)

-- El resultado es Result Error Usuario y el compilador
-- obliga a tratar la rama del fallo antes de seguir
