struct Insignia<Fondo: ShapeStyle>: View {
    let fondo: Fondo
    var body: some View {
        Text("PRO")
            .padding(.horizontal, 10).padding(.vertical, 4)
            .background(fondo, in: .capsule)
            .foregroundStyle(.white.shadow(.drop(radius: 1, y: 1)))
    }
}
