// El modelo entrega lo que la fila necesita ya resuelto
struct FilaArticuloModelo: Identifiable {
    let id: Articulo.ID
    let titulo: String
    let fechaTexto: String        // formateado una sola vez, fuera del cuerpo
    let miniatura: URL?
}

struct FilaArticulo: View, Equatable {
    let datos: FilaArticuloModelo

    var body: some View {
        HStack(spacing: 12) {
            Miniatura(url: datos.miniatura)     // decodificacion en cache y fuera del hilo principal
            VStack(alignment: .leading, spacing: 2) {
                Text(datos.titulo).font(.headline).lineLimit(2)
                Text(datos.fechaTexto).font(.caption).foregroundStyle(.secondary)
            }
        }
    }

    static func == (a: FilaArticulo, b: FilaArticulo) -> Bool { a.datos.id == b.datos.id }
}
