-- La frontera con el exterior: nada entra sin declarar su forma
type alias Chiste =
    { texto : String, votos : Int }

decodChiste : Decode.Decoder Chiste
decodChiste =
    Decode.map2 Chiste
        (Decode.field "texto" Decode.string)
        (Decode.field "votos" Decode.int)

-- Decodificar produce un Result, nunca una excepcion
-- Decode.decodeValue : Decoder a -> Value -> Result Decode.Error a
