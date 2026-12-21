struct Pila {
    var items: [Int] = []
    // func mete(_ x: Int) { items.append(x) }
    // ERROR: cannot use mutating member on immutable value: 'self' is immutable
    mutating func mete(_ x: Int) { items.append(x) }
    func cima() -> Int? { items.last }
}
