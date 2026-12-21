let propuesta = ProposedViewSize(width: nil, height: 400)
let concreta = propuesta.replacingUnspecifiedDimensions()
// width pasa a valer 10, height se conserva en 400
