func busquedaBinaria<C: RandomAccessCollection>(_ c: C, _ objetivo: C.Element) -> C.Index?
    where C.Element: Comparable {
    guard !c.isEmpty else { return nil }
    let medio = c.index(c.startIndex, offsetBy: c.count / 2)
    if c[medio] == objetivo { return medio }
    if c[medio] < objetivo {
        return busquedaBinaria(c[c.index(after: medio)...], objetivo)
    }
    return busquedaBinaria(c[..<medio], objetivo)
}
