@Observable
class Feed {
    var publicaciones: [Publicacion] = []
    var cargando = false
    var error: String?

    func cargar() async {
        cargando = true
        defer { cargando = false }
        do {
            publicaciones = try await cargarPublicaciones()
        } catch {
            self.error = "No se pudo cargar: \(error.localizedDescription)"
        }
    }
}

struct FeedView: View {
    @State private var feed = Feed()

    var body: some View {
        List(feed.publicaciones) { post in
            VStack(alignment: .leading) {
                Text(post.title).font(.headline)
                Text(post.body).font(.caption).foregroundStyle(.secondary)
            }
        }
        .overlay { if feed.cargando { ProgressView() } }
        .task { await feed.cargar() }
    }
}
