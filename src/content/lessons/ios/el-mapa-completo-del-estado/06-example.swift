struct PerfilRaiz: View {
    @State private var perfil = Perfil()          // posee: nace aqui
    @Environment(\.colorScheme) private var tema  // valor del sistema, implicito

    var body: some View {
        EditorPerfil(perfil: perfil)              // pasa la referencia, sin copiar
            .preferredColorScheme(tema)
    }
}

struct EditorPerfil: View {
    @Bindable var perfil: Perfil                  // no posee: solo deriva bindings

    var body: some View {
        Form {
            TextField("Nombre", text: $perfil.nombre)
            Toggle("Publico", isOn: $perfil.esPublico)
        }
    }
}
