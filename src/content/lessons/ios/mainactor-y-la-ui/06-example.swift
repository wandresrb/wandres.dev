@MainActor
final class ImportadorViewModel {
    var progreso = 0.0
    var resumen: Resumen?

    func importar(_ url: URL) async {
        progreso = 0                                   // main actor
        let datos = try? await Almacen.leer(url)        // sale del actor
        let procesado = await Procesador.shared.analizar(datos)
        resumen = procesado                             // vuelve al actor
    }
}
