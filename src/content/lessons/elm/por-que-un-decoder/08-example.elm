-- La puerta unica: fuera hay texto, dentro hay tipos
type Msg
    = Recibido (Result Http.Error Usuario)

-- Y dentro del dominio, ninguna comprobacion defensiva
saludar : Usuario -> String
saludar usuario =
    "Hola, " ++ usuario.nombre
