@Observable
final class Biblioteca {
    var libros: [Libro] = []
    var pendientes: [Libro] { libros.filter { !$0.leido } }
    func marcarLeido(_ id: Libro.ID) {
        guard let i = libros.firstIndex(where: { $0.id == id }) else { return }
        libros[i].leido = true
    }
}

struct BibliotecaView: View {
    @Environment(Biblioteca.self) private var biblioteca
    var body: some View {
        List(biblioteca.pendientes) { libro in
            Text(libro.titulo)
        }
    }
}
