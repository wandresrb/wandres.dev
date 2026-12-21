struct PerfilView: View {
    @Environment(SesionModel.self) private var sesion

    var body: some View {
        Text("Hola, \(sesion.usuario)")
    }
}
