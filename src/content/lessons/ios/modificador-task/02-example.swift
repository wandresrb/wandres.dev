struct DetalleView: View {
    let id: Perfil.ID
    @State private var perfil: Perfil?

    var body: some View {
        Group {
            if let perfil { PerfilCard(perfil: perfil) }
            else { ProgressView() }
        }
        .task {
            perfil = try? await ServicioPerfil.cargar(id)
        }
    }
}
