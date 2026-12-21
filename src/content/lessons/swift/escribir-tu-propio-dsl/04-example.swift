@resultBuilder
enum HTML {
    static func buildBlock(_ partes: [Nodo]...) -> [Nodo] {
        partes.flatMap { $0 }
    }
    static func buildExpression(_ nodo: Nodo) -> [Nodo] { [nodo] }
    static func buildExpression(_ texto: String) -> [Nodo] { [.texto(texto)] }
    static func buildExpression(_ nada: Void) -> [Nodo] { [] }
}
