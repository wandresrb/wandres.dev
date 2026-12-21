extension HTML {
    static func buildOptional(_ parte: [Nodo]?) -> [Nodo] { parte ?? [] }
    static func buildEither(first parte: [Nodo]) -> [Nodo] { parte }
    static func buildEither(second parte: [Nodo]) -> [Nodo] { parte }
    static func buildArray(_ partes: [[Nodo]]) -> [Nodo] { partes.flatMap { $0 } }
}
