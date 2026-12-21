respuestaReal : String
respuestaReal =
    """
    { "id": 42
    , "nombre": "Ada"
    , "plan": "pago"
    , "meses": 12
    , "metadatos": { "creado": "2024-03-01", "origen": "web" }
    }
    """

suite : Test
suite =
    describe "usuarioDecoder"
        [ test "decodifica una respuesta real del servicio" <|
            \_ ->
                Decode.decodeString Usuario.decoder respuestaReal
                    |> Expect.equal
                        (Ok { id = 42, nombre = "Ada", plan = Pago 12 })
        , test "rechaza un plan desconocido" <|
            \_ ->
                Decode.decodeString Usuario.decoder """{ "id": 1, "nombre": "X", "plan": "vitalicio" }"""
                    |> Expect.err
        , fuzz Generadores.usuario "codificar y decodificar devuelve el original" <|
            \u ->
                Encode.encode 0 (Usuario.encoder u)
                    |> Decode.decodeString Usuario.decoder
                    |> Expect.equal (Ok u)
        ]
