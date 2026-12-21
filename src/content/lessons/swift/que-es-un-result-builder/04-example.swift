@resultBuilder
enum ConstructorDeTexto {
    static func buildBlock(_ partes: String...) -> String {
        partes.joined(separator: "\n")
    }
}

func documento(@ConstructorDeTexto contenido: () -> String) -> String {
    contenido()
}
