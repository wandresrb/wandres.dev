@Environment(\.accessibilityReduceMotion) private var menosMovimiento

var body: some View {
    icono
        .phaseAnimator(menosMovimiento ? [1.0] : [1.0, 1.15, 1.0]) { v, escala in
            v.scaleEffect(escala)
        }
}
