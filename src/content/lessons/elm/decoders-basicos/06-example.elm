-- Replicar un plan sobre una coleccion
list          : Decoder a -> Decoder (List a)
dict          : Decoder a -> Decoder (Dict String a)
keyValuePairs : Decoder a -> Decoder (List ( String, a ))

-- Composicion directa: campos, listas y anidamiento
etiquetas : Decoder (List String)
etiquetas =
    field "etiquetas" (list string)

puntuaciones : Decoder (Dict String Int)
puntuaciones =
    at [ "datos", "puntuaciones" ] (dict int)
