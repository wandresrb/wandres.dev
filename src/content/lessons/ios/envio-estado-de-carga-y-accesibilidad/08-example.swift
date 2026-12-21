Button { Task { await enviar() } } label: {
    if estado == .enviando {
        ProgressView().controlSize(.small)
    } else {
        Text("Crear cuenta")
    }
}
.disabled(estado == .enviando)
.accessibilityLabel(estado == .enviando ? "Enviando" : "Crear cuenta")
.accessibilityFocused($focoAccesible, equals: .boton)

TextField("Correo", text: $formulario.correo)
    .accessibilityLabel("Correo electrónico")
    .accessibilityValue(erroresRemotos[.correo] ?? formulario.correo)
    .accessibilityFocused($focoAccesible, equals: .correo)
