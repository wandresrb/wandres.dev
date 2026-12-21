// SwiftUI por defecto: estado disperso y efecto soldado a la vista
struct PerfilView: View {
  @State private var nombre = ""
  @State private var cargando = false
  @State private var error: String?
  @State private var usuario: Usuario?

  var body: some View {
    Form {
      TextField("Nombre", text: $nombre)
      if cargando { ProgressView() }
    }
    .task {
      cargando = true
      do { usuario = try await api.cargarPerfil() }   // efecto dentro del body
      catch { error = "fallo al cargar" }
      cargando = false
    }
  }
}
