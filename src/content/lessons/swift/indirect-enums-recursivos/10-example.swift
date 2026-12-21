func plegar(_ e: Expr) -> Expr {
    switch e {
    case .suma(let a, let b):
        switch (plegar(a), plegar(b)) {
        case (.literal(let x), .literal(let y)): return .literal(x + y)
        case (let pa, let pb):                   return .suma(pa, pb)
        }
    default:
        return e
    }
}
