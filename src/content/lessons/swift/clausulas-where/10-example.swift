extension Array where Element: Numeric {
    var total: Element { reduce(.zero, +) }
}

extension Collection where Element: Equatable {
    func todosIguales() -> Bool {
        guard let primero = first else { return true }
        return allSatisfy { $0 == primero }
    }
}

[1, 2, 3].total            // 6
["a", "b"].total           // error en compilacion: String no es Numeric
