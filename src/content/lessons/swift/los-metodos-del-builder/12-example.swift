extension ConstructorDeNodos {
    static func buildPartialBlock(first parte: [Nodo]) -> [Nodo] { parte }
    static func buildPartialBlock(accumulated: [Nodo], next: [Nodo]) -> [Nodo] {
        accumulated + next
    }
}
