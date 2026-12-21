func rellenar<C: RangeReplaceableCollection>(_ c: inout C, con x: C.Element) {
    c.append(x)          // con un existencial cerrado esto no compilaria
}
