VStack(alignment: .leading, spacing: 4) {
    TextField("Correo", text: $formulario.correo)
        .focused($campoActivo, equals: .correo)
    if debeMostrar(.correo), let error = formulario.errorCorreo {
        Text(error.rawValue)
            .font(.footnote)
            .foregroundStyle(.red)
            .accessibilityLabel("Error en correo. \(error.rawValue)")
    }
}
