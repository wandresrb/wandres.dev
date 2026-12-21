module CarritoTest exposing (suite)

import Carrito exposing (Item, total)
import Expect
import Test exposing (Test, describe, test)

item : String -> Int -> Int -> Item
item nombre precio unidades =
    { nombre = nombre, precio = precio, unidades = unidades }

suite : Test
suite =
    describe "Carrito"
        [ describe "total"
            [ test "un carrito vacio suma cero" <|
                \_ ->
                    total []
                        |> Expect.equal 0
            , test "multiplica precio por unidades" <|
                \_ ->
                    total [ item "cafe" 350 2 ]
                        |> Expect.equal 700
            , test "acumula varias lineas" <|
                \_ ->
                    total [ item "cafe" 350 2, item "te" 300 1 ]
                        |> Expect.equal 1000
            ]
        ]
