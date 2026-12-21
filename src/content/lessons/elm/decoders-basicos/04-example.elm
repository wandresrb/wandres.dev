-- Un combinador: recibe un Decoder y devuelve un Decoder
field : String -> Decoder a -> Decoder a
at    : List String -> Decoder a -> Decoder a
index : Int -> Decoder a -> Decoder a

-- Anidar es aplicar field dentro de field
nombreDecoder : Decoder String
nombreDecoder =
    field "usuario" (field "perfil" (field "nombre" string))

-- Y at es exactamente eso, escrito de un tirón
mismoNombre : Decoder String
mismoNombre =
    at [ "usuario", "perfil", "nombre" ] string
