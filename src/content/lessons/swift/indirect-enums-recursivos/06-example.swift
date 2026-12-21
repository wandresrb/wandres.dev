indirect enum Expr {
    case literal(Double)
    case variable(String)
    case suma(Expr, Expr)
    case producto(Expr, Expr)
    case negacion(Expr)
}
