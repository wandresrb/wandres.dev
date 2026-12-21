-- foldl : (a -> b -> b) -> b -> List a -> b
List.foldl (+) 0 [ 1, 2, 3, 4 ]          -- 10
List.foldl (::) [] [ 1, 2, 3 ]           -- [ 3, 2, 1 ], invierte
List.foldr (::) [] [ 1, 2, 3 ]           -- [ 1, 2, 3 ], reconstruye

-- map y filter son pliegues disfrazados
mapConFold : (a -> b) -> List a -> List b
mapConFold f lista =
    List.foldr (\x acc -> f x :: acc) [] lista

filterConFold : (a -> Bool) -> List a -> List a
filterConFold p lista =
    List.foldr
        (\x acc ->
            if p x then
                x :: acc

            else
                acc
        )
        []
        lista
