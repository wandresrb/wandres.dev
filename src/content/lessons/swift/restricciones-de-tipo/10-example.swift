// Innecesariamente estricto: no usamos el orden para nada
func contarApariciones<T: Comparable>(_ x: T, en lista: [T]) -> Int {
    lista.filter { $0 == x }.count
}

// Correcto: la igualdad basta, y ahora admite muchos mas tipos
func contarApariciones<T: Equatable>(_ x: T, en lista: [T]) -> Int {
    lista.filter { $0 == x }.count
}
