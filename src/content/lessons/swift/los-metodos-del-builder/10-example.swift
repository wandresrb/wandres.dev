static func buildArray(_ partes: [[Nodo]]) -> [Nodo] {
    partes.flatMap { $0 }
}
