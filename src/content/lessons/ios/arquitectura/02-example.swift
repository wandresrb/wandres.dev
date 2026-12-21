@Observable
class BibliotecaModel {
    var libros: [Libro] = []
    func añadir(_ libro: Libro) { libros.append(libro) }
    var pendientes: [Libro] { libros.filter { !$0.leido } }
}

struct BibliotecaView: View {
    @State private var modelo = BibliotecaModel()
    var body: some View {
        List(modelo.pendientes) { Text($0.titulo) }
    }
}
