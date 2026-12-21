struct FichaMal: View {
    @State private var nombre: String

    init(usuario: Usuario) {
        _nombre = State(initialValue: usuario.nombre)   // foto unica, no se resincroniza
    }

    var body: some View { TextField("Nombre", text: $nombre) }
}

struct FichaBien: View {
    @Bindable var usuario: Usuario                      // escribe en la fuente real

    var body: some View { TextField("Nombre", text: $usuario.nombre) }
}
