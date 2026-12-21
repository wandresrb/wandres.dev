struct PerfilView: View {
    @State private var nombre = "Cargando…"

    var body: some View {
        Text(nombre)
            .task {
                nombre = await obtenerUsuario()
            }
    }
}
