import Expect

ejemplos : Test
ejemplos =
    describe "vocabulario de expectativas"
        [ test "igualdad estructural" <|
            \_ -> Expect.equal [ 1, 2, 3 ] (List.sort [ 3, 1, 2 ])
        , test "orden" <|
            \_ -> Expect.lessThan 100 (total [ item "te" 300 1 ] // 10)
        , test "resultado correcto sin fijar el valor" <|
            \_ -> Expect.ok (Carrito.validar [ item "cafe" 350 1 ])
        , test "fallo esperado" <|
            \_ -> Expect.err (Carrito.validar [ item "cafe" 350 0 ])
        , test "varias propiedades sobre el mismo sujeto" <|
            \_ ->
                Carrito.resumen [ item "cafe" 350 2 ]
                    |> Expect.all
                        [ .lineas >> Expect.equal 1
                        , .importe >> Expect.greaterThan 0
                        , .importe >> Expect.equal 700
                        ]
        ]
