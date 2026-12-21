struct AltaView: View {
    enum Campo: Hashable { case nombre, correo, clave }

    @State private var nombre = ""
    @State private var correo = ""
    @State private var clave = ""
    @FocusState private var campoActivo: Campo?

    var body: some View {
        Form {
            TextField("Nombre", text: $nombre)
                .focused($campoActivo, equals: .nombre)
            TextField("Correo", text: $correo)
                .focused($campoActivo, equals: .correo)
            SecureField("Contraseña", text: $clave)
                .focused($campoActivo, equals: .clave)
        }
    }
}
