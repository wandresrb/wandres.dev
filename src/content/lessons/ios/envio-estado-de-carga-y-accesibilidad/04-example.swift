Button {
    Task { await enviar() }
} label: {
    if estado == .enviando {
        ProgressView().controlSize(.small)
    } else {
        Text("Crear cuenta")
    }
}
.disabled(estado == .enviando)
