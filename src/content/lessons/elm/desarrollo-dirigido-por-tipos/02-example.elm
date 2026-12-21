-- Paso 1: escribir el tipo, sin cuerpo todavia
masVotado : List Chiste -> Maybe Chiste
masVotado chistes =
    Debug.todo "pendiente"

-- Paso 2: el esqueleto que la forma del tipo sugiere
masVotado : List Chiste -> Maybe Chiste
masVotado chistes =
    case chistes of
        [] ->
            Nothing

        primero :: resto ->
            Debug.todo "comparar primero con el mejor del resto"

-- Paso 3: refinar hasta que compile
masVotado : List Chiste -> Maybe Chiste
masVotado chistes =
    List.foldl mejorDeDos Nothing chistes
