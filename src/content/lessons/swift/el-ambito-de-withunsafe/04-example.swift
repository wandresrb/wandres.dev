func withUnsafePointer<T, Resultado>(
    to valor: inout T,
    _ cuerpo: (UnsafePointer<T>) throws -> Resultado
) rethrows -> Resultado
