import Json.Decode.Pipeline exposing (hardcoded, optional, required)

-- Cada paso consume un argumento de la funcion constructora
-- required : String -> Decoder a -> Decoder (a -> b) -> Decoder b

usuarioDecoder : Decoder Usuario
usuarioDecoder =
    succeed Usuario
        |> required "nombre" string
        |> required "edad" int
        |> optional "activo" bool True
