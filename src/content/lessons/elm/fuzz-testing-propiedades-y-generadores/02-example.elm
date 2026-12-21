module OrdenTest exposing (suite)

import Expect
import Fuzz exposing (int, list, string)
import Orden exposing (ordenar)
import Test exposing (Test, describe, fuzz, fuzz2)

suite : Test
suite =
    describe "ordenar"
        [ fuzz (list int) "conserva la longitud" <|
            \xs ->
                List.length (ordenar xs)
                    |> Expect.equal (List.length xs)
        , fuzz (list int) "el resultado esta ordenado" <|
            \xs ->
                let
                    ys =
                        ordenar xs
                in
                List.map2 (<=) ys (List.drop 1 ys)
                    |> List.all identity
                    |> Expect.equal True
        , fuzz (list int) "es idempotente" <|
            \xs ->
                ordenar (ordenar xs)
                    |> Expect.equal (ordenar xs)
        , fuzz (list int) "coincide con la implementacion de referencia" <|
            \xs ->
                ordenar xs
                    |> Expect.equal (List.sort xs)
        ]
