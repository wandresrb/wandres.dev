module PrecioTest exposing (suite)

import Expect
import Precio exposing (Cupon(..), aplicarCupon)
import Test exposing (Test, describe, test)

suite : Test
suite =
    describe "aplicarCupon"
        [ test "un porcentaje reduce el importe" <|
            \_ ->
                aplicarCupon (Porcentaje 20) 1000
                    |> Expect.equal 800
        , test "un descuento fijo nunca deja el importe por debajo de cero" <|
            \_ ->
                aplicarCupon (Fijo 1500) 1000
                    |> Expect.equal 0
        , test "un cupon caducado deja el importe intacto" <|
            \_ ->
                aplicarCupon Caducado 1000
                    |> Expect.equal 1000
        ]
