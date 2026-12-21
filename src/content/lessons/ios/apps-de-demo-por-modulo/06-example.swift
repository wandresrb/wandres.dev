enum Escenario: String, CaseIterable, Identifiable {
    case conDatos, vacio, queFalla, lento
    var id: Self { self }
    var cliente: ClienteAPIFalso {
        switch self {
        case .conDatos: .conDatos
        case .vacio: .vacio
        case .queFalla: .queFalla
        case .lento: .lento
        }
    }
}

// El .id fuerza a reconstruir la vista al cambiar de escenario
struct SelectorDeEscenario: View {
    @State private var escenario: Escenario = .conDatos
    var body: some View {
        VStack {
            Picker("Escenario", selection: $escenario) {
                ForEach(Escenario.allCases) { Text($0.rawValue).tag($0) }
            }
            .pickerStyle(.segmented)
            PerfilView(cliente: escenario.cliente, usuario: .ejemplo)
                .id(escenario)
        }
    }
}
