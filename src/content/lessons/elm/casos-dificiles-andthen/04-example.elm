andThen : (a -> Decoder b) -> Decoder a -> Decoder b
succeed : a -> Decoder a
fail    : String -> Decoder a

type Evento
    = Clic Int Int
    | Tecla String
    | Cierre

eventoDecoder : Decoder Evento
eventoDecoder =
    field "tipo" string
        |> andThen porTipo

porTipo : String -> Decoder Evento
porTipo tipo =
    case tipo of
        "clic" ->
            map2 Clic (field "x" int) (field "y" int)

        "tecla" ->
            map Tecla (field "codigo" string)

        "cierre" ->
            succeed Cierre

        otro ->
            fail ("Tipo de evento desconocido: " ++ otro)
