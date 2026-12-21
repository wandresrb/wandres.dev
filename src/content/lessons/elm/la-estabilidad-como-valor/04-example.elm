-- La superficie que hay que aprender es pequena y no se mueve
-- Todas estas firmas son identicas a las de hace anos

-- List.map : (a -> b) -> List a -> List b
-- List.filter : (a -> Bool) -> List a -> List a
-- Maybe.withDefault : a -> Maybe a -> a
-- Result.map : (a -> b) -> Result e a -> Result e b

resumen : List Int -> Int
resumen numeros =
    numeros
        |> List.filter (\n -> n > 0)
        |> List.map (\n -> n * 2)
        |> List.sum
