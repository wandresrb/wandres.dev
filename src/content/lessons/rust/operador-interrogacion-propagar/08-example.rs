match Try::branch(expr) {
    ControlFlow::Continue(v) => v,                      // sigue con el valor
    ControlFlow::Break(residuo) => return FromResidual::from_residual(residuo),
}
