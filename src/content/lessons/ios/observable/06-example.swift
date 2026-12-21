struct AjustesView: View {
    @Bindable var ajustes: AjustesModel

    var body: some View {
        Form {
            TextField("Nombre", text: $ajustes.nombre)     // $ del modelo
            Toggle("Modo oscuro", isOn: $ajustes.oscuro)
        }
    }
}
