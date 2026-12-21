-- Propiedad: codificar y decodificar devuelve el valor original
idaYVuelta : Test
idaYVuelta =
    fuzz usuarioFuzzer "codificar y decodificar es la identidad" <|
        \usuario ->
            usuario
                |> codificarUsuario
                |> Json.Decode.decodeValue usuarioDecoder
                |> Expect.equal (Ok usuario)
