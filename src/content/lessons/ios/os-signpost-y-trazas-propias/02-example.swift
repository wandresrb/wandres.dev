import os

let registro = OSSignposter(
    subsystem: "com.ejemplo.app",
    category: "Rendimiento"
)

func cargarFeed(pagina: Int) async throws -> [Publicacion] {
    let id = registro.makeSignpostID()
    let estado = registro.beginInterval("CargaDelFeed", id: id, "pagina=\(pagina, privacy: .public)")
    defer { registro.endInterval("CargaDelFeed", estado) }

    let datos = try await red.obtener(pagina: pagina)
    registro.emitEvent("RespuestaRecibida", id: id, "bytes=\(datos.count, privacy: .public)")
    return try decodificador.decode([Publicacion].self, from: datos)
}
