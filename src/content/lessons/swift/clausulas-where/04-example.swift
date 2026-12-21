func sumar<C: Collection>(_ c: C) -> Int where C.Element == Int {
    c.reduce(0, +)
}

func ordenado<C: Collection>(_ c: C) -> [C.Element] where C.Element: Comparable {
    c.sorted()
}
