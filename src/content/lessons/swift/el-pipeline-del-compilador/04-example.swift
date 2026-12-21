func ejemplo(_ cond: Bool) -> Int {
    let n: Int
    if cond { n = 1 }
    return n   // error de inicializacion definitiva: emitido por un pase de SIL
}
