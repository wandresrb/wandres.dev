struct PanelView: View {
  @State private var sesion = Sesion()   // posee el modelo

  var body: some View {
    VStack {
      NombreView(sesion: sesion)         // lo recibe prestado, sin envoltorio
      EditorView(sesion: sesion)
    }
  }
}

struct NombreView: View {
  let sesion: Sesion
  var body: some View { Text(sesion.usuario) }   // solo depende de usuario
}

struct EditorView: View {
  @Bindable var sesion: Sesion
  var body: some View { TextField("Usuario", text: $sesion.usuario) }
}
