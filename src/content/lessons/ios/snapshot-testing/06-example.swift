// Tolerancia explicita: util entre versiones del simulador, peligrosa como norma.
assertSnapshot(
    of: FichaTarea(tarea: .ejemploCorto),
    as: .image(precision: 0.99, perceptualPrecision: 0.98, layout: .sizeThatFits)
)
