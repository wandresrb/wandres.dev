suite : Test
suite =
    describe "Informes"
        [ test "exportar solo se habilita con informe listo" <|
            \_ ->
                modeloBase
                    |> conInforme (Lista informeDeEjemplo)
                    |> puedeExportar
                    |> Expect.equal True
        , fuzz listaDeFilas "el total nunca depende del orden" <|
            \filas ->
                Expect.equal
                    (total filas)
                    (total (List.reverse filas))
        , test "el decoder acepta la respuesta real del API" <|
            \_ ->
                Json.Decode.decodeString decodificarInforme respuestaCapturada
                    |> Expect.ok
        ]
