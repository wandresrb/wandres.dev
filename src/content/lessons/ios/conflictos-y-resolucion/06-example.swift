// Estado mutable: dos incrementos simultaneos pierden uno de los dos
@Model final class Album { var visitas: Int = 0 }

// Operaciones acumuladas: cada dispositivo escribe su propia partida y nadie pisa a nadie
@Model final class ParteDeVisitas {
    var album: UUID = UUID()
    var dispositivo: UUID = UUID()      // clave: una fila por origen
    var total: Int = 0
    init() {}
}

func visitasDe(_ album: UUID, en partes: [ParteDeVisitas]) -> Int {
    partes.filter { $0.album == album }.reduce(0) { $0 + $1.total }
}
