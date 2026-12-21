@Environment(\.horizontalSizeClass) private var ancho

var body: some View {
    if ancho == .regular {
        PanelDoble()          // hay sitio: dos cosas a la vez
    } else {
        PanelApilado()        // no hay sitio: una cada vez
    }
}
