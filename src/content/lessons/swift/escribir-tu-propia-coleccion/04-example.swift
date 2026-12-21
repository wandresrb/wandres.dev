struct Bolsa<T>: Collection {
    private var items: [T]
    var startIndex: Int { items.startIndex }
    var endIndex: Int { items.endIndex }
    func index(after i: Int) -> Int { items.index(after: i) }
    subscript(i: Int) -> T { items[i] }
}
