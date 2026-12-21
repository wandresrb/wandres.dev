// El algoritmo es correcto para cualquier Collection, pero solo es
// logaritmico si el salto es constante. La restriccion lo hace explicito.
func busquedaBinaria<C: RandomAccessCollection>(
    _ c: C, _ objetivo: C.Element
) -> C.Index? where C.Element: Comparable {
    var bajo = c.startIndex, alto = c.endIndex
    while bajo < alto {
        let medio = c.index(bajo, offsetBy: c.distance(from: bajo, to: alto) / 2)
        if c[medio] == objetivo { return medio }
        if c[medio] < objetivo { bajo = c.index(after: medio) } else { alto = medio }
    }
    return nil
}
