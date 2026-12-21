-- Dato al final: la aplicacion parcial produce una funcion util
String.repeat : Int -> String -> String
List.map : (a -> b) -> List a -> List b
Maybe.withDefault : a -> Maybe a -> a
Dict.insert : comparable -> v -> Dict comparable v -> Dict comparable v

-- Y por eso todas estas expresiones son funciones de un argumento
String.repeat 3          -- String -> String
Maybe.withDefault 0      -- Maybe Int -> Int
Dict.insert "clave" 42   -- Dict String Int -> Dict String Int
