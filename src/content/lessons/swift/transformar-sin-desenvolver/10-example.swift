func ambos<A, B>(_ a: A?, _ b: B?) -> (A, B)? {
    guard let a, let b else { return nil }
    return (a, b)
}

let intervalo = ambos(inicio, fin).map(Intervalo.init)
