func agrupar<C: Collection, K: Hashable>(
    _ coleccion: C,
    por clave: (C.Element) throws -> K
) rethrows -> [K: [C.Element]]
