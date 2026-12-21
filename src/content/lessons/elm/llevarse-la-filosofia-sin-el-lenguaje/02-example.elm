-- El principio en su forma original: el estado imposible no se escribe
type EstadoRemoto error dato
    = NoPedido
    | Cargando
    | Fallo error
    | Cargado dato

-- No existe la combinacion cargando mas datos presentes,
-- ni la de fallo mas datos presentes, porque no hay como escribirla.
ver : EstadoRemoto String Int -> String
ver estado =
    case estado of
        NoPedido ->
            "sin pedir"

        Cargando ->
            "cargando"

        Fallo mensaje ->
            "error: " ++ mensaje

        Cargado n ->
            String.fromInt n
