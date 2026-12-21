func aplanarOrdenado<C: Collection>(_ c: C) -> [C.Element.Element]
where C.Element: Collection, C.Element.Element: Comparable {
    c.flatMap { $0 }.sorted()
}
