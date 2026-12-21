struct AvisoDegradado: View {
    let estado: EstadoNotificaciones

    var body: some View {
        if !estado.puedeAlertar {
            ContentUnavailableView {
                Label("Sin avisos de entrega", systemImage: "bell.slash")
            } description: {
                Text("Los cambios seguirán apareciendo aquí con marca de no leído.")
            } actions: {
                Button("Activar en Ajustes") {
                    if let url = URL(string: UIApplication.openSettingsURLString) {
                        UIApplication.shared.open(url)
                    }
                }
            }
        }
    }
}
