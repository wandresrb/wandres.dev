-- Anteponer es constante y comparte el resto de la lista
nuevos : List Int
nuevos =
    1 :: [ 2, 3, 4 ]

-- Recorrer es el modo natural de trabajar con listas
sumaPares : List Int -> Int
sumaPares =
    List.filter (\n -> modBy 2 n == 0)
        >> List.sum

-- Buscar por identidad obliga a recorrer, y devuelve Maybe
buscar : Int -> List Usuario -> Maybe Usuario
buscar id =
    List.filter (\u -> u.id == id)
        >> List.head
