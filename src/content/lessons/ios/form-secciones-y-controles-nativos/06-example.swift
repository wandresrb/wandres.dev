Form {
    Section {
        Picker("Tema", selection: $tema) {
            ForEach(Tema.allCases) { t in Text(t.titulo).tag(t) }
        }
        .pickerStyle(.navigationLink)
    } header: {
        Text("Apariencia")
    } footer: {
        Text("Automático sigue la configuración del sistema.")
    }
}
