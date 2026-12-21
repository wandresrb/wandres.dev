struct AjustesView: View {
    @Environment(AjustesModel.self) private var ajustes

    var body: some View {
        @Bindable var ajustes = ajustes      // habilita los $bindings
        Toggle("Notificaciones", isOn: $ajustes.notificaciones)
    }
}
