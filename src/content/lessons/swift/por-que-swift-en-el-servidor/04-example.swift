// Los tipos de valor no participan en ARC salvo por su almacenamiento interno
struct Metricas: Sendable {
    var atendidas: Int
    var fallidas: Int
}

// Los parametros prestados evitan retener y soltar en cada llamada
func resumir(_ m: borrowing Metricas) -> Int {
    m.atendidas + m.fallidas
}
