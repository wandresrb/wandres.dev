module Positivo exposing (Positivo, desde, valor)

type Positivo
    = Positivo Int

desde : Int -> Maybe Positivo
desde n =
    if n > 0 then
        Just (Positivo n)

    else
        Nothing

valor : Positivo -> Int
valor (Positivo n) =
    n
