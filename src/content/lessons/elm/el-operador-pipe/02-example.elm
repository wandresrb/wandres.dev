-- La definicion completa, sin trucos
(|>) : a -> (a -> b) -> b
(|>) valor funcion =
    funcion valor

-- Por eso estas dos expresiones son la misma
String.toUpper "elm"
"elm" |> String.toUpper

-- Y por eso una cadena se aplana
palabrasDistintas : String -> Int
palabrasDistintas texto =
    texto
        |> String.toLower
        |> String.words
        |> List.filter (\p -> String.length p > 3)
        |> Set.fromList
        |> Set.size
