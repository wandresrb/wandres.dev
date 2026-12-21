// Lo que escribes
let valor = puede_fallar()?;

// A lo que desciende (conceptual)
let valor = match Try::branch(puede_fallar()) {
    ControlFlow::Continue(v) => v,
    ControlFlow::Break(residual) => return FromResidual::from_residual(residual),
};
