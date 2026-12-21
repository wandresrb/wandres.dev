@Environment(\.layoutDirection) private var direccion

var body: some View {
    Insignia()
        .offset(x: direccion == .rightToLeft ? -12 : 12)
}
