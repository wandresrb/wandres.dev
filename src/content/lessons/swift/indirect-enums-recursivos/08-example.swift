func evaluar(_ e: Expr, entorno: [String: Double]) throws -> Double {
    switch e {
    case .literal(let x):
        return x
    case .variable(let nombre):
        guard let v = entorno[nombre] else { throw ErrorEval.sinLigar(nombre) }
        return v
    case .suma(let a, let b):
        return try evaluar(a, entorno: entorno) + evaluar(b, entorno: entorno)
    case .producto(let a, let b):
        return try evaluar(a, entorno: entorno) * evaluar(b, entorno: entorno)
    case .negacion(let a):
        return -(try evaluar(a, entorno: entorno))
    }
}
