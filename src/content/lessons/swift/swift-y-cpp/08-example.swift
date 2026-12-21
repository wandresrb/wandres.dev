func maximo<C: Collection>(_ c: C) -> C.Element? where C.Element: Comparable {
    c.reduce(nil) { acumulado, actual in
        guard let a = acumulado else { return actual }
        return actual > a ? actual : a
    }
}
