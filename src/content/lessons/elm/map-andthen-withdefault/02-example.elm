-- La piramide: la logica util cabe en una linea y el andamiaje ocupa quince
totalDeLaCesta : String -> String -> Maybe Int
totalDeLaCesta textoPrecio textoCantidad =
    case String.toInt textoPrecio of
        Nothing ->
            Nothing

        Just precio ->
            case String.toInt textoCantidad of
                Nothing ->
                    Nothing

                Just cantidad ->
                    Just (precio * cantidad)
