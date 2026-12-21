-- Maybe.map : (a -> b) -> Maybe a -> Maybe b
Maybe.map String.toUpper (Just "elm")      -- Just "ELM"
Maybe.map String.toUpper Nothing           -- Nothing

-- Result.map : (a -> b) -> Result e a -> Result e b
Result.map (\n -> n * 2) (Ok 21)           -- Ok 42
Result.map (\n -> n * 2) (Err "invalido")  -- Err "invalido"
