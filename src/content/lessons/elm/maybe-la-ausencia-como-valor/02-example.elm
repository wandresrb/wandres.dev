-- Maybe no es magia del lenguaje: es una union etiquetada corriente
type Maybe a
    = Just a
    | Nothing

-- La firma confiesa la posibilidad de ausencia antes de leer el cuerpo
buscarUsuario : Int -> List Usuario -> Maybe Usuario
buscarUsuario id usuarios =
    case List.filter (\u -> u.id == id) usuarios of
        encontrado :: _ ->
            Just encontrado

        [] ->
            Nothing
