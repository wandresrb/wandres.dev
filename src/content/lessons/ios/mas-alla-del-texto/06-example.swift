@Environment(\.accessibilityReduceMotion) private var menosMovimiento

var body: some View {
    Panel()
        .transition(menosMovimiento ? .opacity : .slide)
        .animation(menosMovimiento ? .none : .spring(duration: 0.4), value: visible)
}
