func codificarTodos<each T: Encodable>(_ valores: repeat each T) throws -> [Data] {
    var salida: [Data] = []
    let codificador = JSONEncoder()
    for valor in repeat each valores {
        salida.append(try codificador.encode(valor))
    }
    return salida
}

func sonIguales<each T: Equatable>(
    _ a: repeat each T, _ b: repeat each T
) -> Bool {
    for (x, y) in repeat (each a, each b) {
        if x != y { return false }
    }
    return true
}
