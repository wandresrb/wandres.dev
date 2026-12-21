Form {
    Section("Cuenta") {
        TextField("Nombre", text: $nombre)
        Picker("Zona horaria", selection: $zona) {
            ForEach(Zona.allCases) { z in Text(z.titulo).tag(z) }
        }
        Toggle("Recibir avisos", isOn: $avisos)
    }
}
#if os(macOS)
.formStyle(.columns)
#else
.formStyle(.grouped)
#endif
