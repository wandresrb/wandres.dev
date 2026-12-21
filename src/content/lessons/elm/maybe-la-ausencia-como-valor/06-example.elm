-- Firmas de la biblioteca estandar que declaran su parcialidad
-- List.head : List a -> Maybe a
-- String.toInt : String -> Maybe Int
-- Dict.get : comparable -> Dict comparable v -> Maybe v
-- Array.get : Int -> Array a -> Maybe a

ejemplos : List (Maybe Int)
ejemplos =
    [ List.head []              -- Nothing
    , List.head [ 1, 2, 3 ]     -- Just 1
    , String.toInt "42"         -- Just 42
    , String.toInt "cuarenta"   -- Nothing
    ]
