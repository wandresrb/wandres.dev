// una sola pasada: Sequence basta
func suma<S: Sequence>(_ s: S) -> Int where S.Element == Int {
    s.reduce(0, +)
}

// necesita indices y varias pasadas: Collection
func pares<C: Collection>(_ c: C) -> [(C.Element, C.Element)] {
    zip(c, c.dropFirst()).map { ($0, $1) }
}

// necesita saltar al centro en tiempo constante: RandomAccess
func mediana<C: RandomAccessCollection>(_ c: C) -> C.Element?
    where C.Element: Comparable {
    guard !c.isEmpty else { return nil }
    return c.sorted()[c.count / 2]
}
