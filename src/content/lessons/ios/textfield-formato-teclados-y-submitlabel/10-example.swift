SecureField("Contraseña", text: $clave)
    .textContentType(.newPassword)

TextField("Notas", text: $notas, axis: .vertical)
    .lineLimit(3...8)

TextEditor(text: $articulo)
    .frame(minHeight: 200)
