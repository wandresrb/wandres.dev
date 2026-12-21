-- Otra huella del gobierno: la biblioteca base es uniforme
-- El dato que se transforma va siempre en el ultimo argumento,
-- de modo que todo compone igual con el mismo operador.

-- List.map : (a -> b) -> List a -> List b
-- Set.filter : (a -> Bool) -> Set a -> Set a
-- Dict.insert : k -> v -> Dict k v -> Dict k v

etiquetas : List String -> List String
etiquetas nombres =
    nombres
        |> List.map String.trim
        |> List.filter (\n -> n /= "")
        |> List.sort
