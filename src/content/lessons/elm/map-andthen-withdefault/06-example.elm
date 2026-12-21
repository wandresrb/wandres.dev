-- Maybe.andThen : (a -> Maybe b) -> Maybe a -> Maybe b
-- Result.andThen : (a -> Result e b) -> Result e a -> Result e b

totalDeLaCesta : String -> String -> Maybe Int
totalDeLaCesta textoPrecio textoCantidad =
    String.toInt textoPrecio
        |> Maybe.andThen
            (\precio ->
                String.toInt textoCantidad
                    |> Maybe.map (\cantidad -> precio * cantidad)
            )

-- Cadena lineal: cada paso recibe el exito del anterior
edadDelPerfil : Dict String Usuario -> String -> Maybe Int
edadDelPerfil usuarios nombre =
    Dict.get nombre usuarios
        |> Maybe.andThen .perfil
        |> Maybe.andThen (\perfil -> String.toInt perfil.edad)
        |> Maybe.map (\edad -> edad + 1)
