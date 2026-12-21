Form {
    Section("Perfil") {
        TextField("Nombre visible", text: $nombre)
        LabeledContent("Identificador", value: cuenta.id)
    }

    Section {
        Toggle("Sincronizar en segundo plano", isOn: $sincroniza)
    } footer: {
        Text("La sincronización usa datos móviles cuando no hay red conocida.")
    }
}
.formStyle(.grouped)
