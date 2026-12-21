// Adaptador: transforma cada componente y conserva la aridad y los tipos
func mapear<each Entrada, each Salida>(
    _ valores: repeat each Entrada,
    con transformar: (repeat (each Entrada) -> each Salida)
) -> (repeat each Salida) {
    (repeat (each transformar)(each valores))
}
