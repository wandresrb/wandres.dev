protocol Coleccionable<Elemento> {
    associatedtype Elemento
    func todos() -> [Elemento]
}

let fuentes: [any Coleccionable<Int>] = []   // hueco cerrado en Int
