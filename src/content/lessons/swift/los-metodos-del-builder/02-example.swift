@resultBuilder
enum ConstructorDeNodos {
    static func buildExpression(_ texto: String) -> [Nodo] { [.texto(texto)] }
    static func buildExpression(_ nodo: Nodo) -> [Nodo] { [nodo] }
    static func buildBlock(_ partes: [Nodo]...) -> [Nodo] { partes.flatMap { $0 } }
}
