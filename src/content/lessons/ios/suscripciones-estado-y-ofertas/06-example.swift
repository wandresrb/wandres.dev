struct BotonGestion: View {
    @State private var mostrandoGestion = false

    var body: some View {
        Button("Gestionar suscripción") { mostrandoGestion = true }
            .manageSubscriptionsSheet(isPresented: $mostrandoGestion)
    }
}
