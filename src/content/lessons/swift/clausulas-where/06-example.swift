func intercalar<A: Sequence, B: Sequence>(
    _ a: A, _ b: B
) -> [A.Element] where A.Element == B.Element {
    var salida: [A.Element] = []
    var ia = a.makeIterator(), ib = b.makeIterator()
    while let x = ia.next(), let y = ib.next() {
        salida.append(x); salida.append(y)
    }
    return salida
}
