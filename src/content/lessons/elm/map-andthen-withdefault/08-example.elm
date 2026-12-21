Maybe.withDefault 0 (Just 42)          -- 42
Maybe.withDefault 0 Nothing            -- 0
Result.withDefault "sin nombre" (Err e) -- "sin nombre"

-- Combinar dos contenedores independientes sin encadenarlos
Maybe.map2 (\a b -> a ++ " " ++ b) (Just "Evan") (Just "Czaplicki")
