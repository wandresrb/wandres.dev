#Preview("Contraste y movimiento reducidos") {
    Panel()
        .environment(\.accessibilityReduceMotion, true)
        .environment(\.accessibilityReduceTransparency, true)
        .environment(\.colorSchemeContrast, .increased)
        .preferredColorScheme(.dark)
}
