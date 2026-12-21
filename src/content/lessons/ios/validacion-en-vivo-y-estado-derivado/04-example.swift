@State private var formulario = Formulario()
@State private var madurados: Set<Campo> = []
@State private var intentoDeEnvio = false
@FocusState private var campoActivo: Campo?

private func debeMostrar(_ campo: Campo) -> Bool {
    intentoDeEnvio || madurados.contains(campo)
}

var body: some View {
    Form { /* campos */ }
        .onChange(of: campoActivo) { anterior, _ in
            if let anterior { madurados.insert(anterior) }
        }
}
