let firmante = OSSignposter(subsystem: "app.informes", category: "carga")

func procesarMedido(_ datos: Data) throws -> [Fila] {
    let estado = firmante.beginInterval("decodificar")
    defer { firmante.endInterval("decodificar", estado) }
    return try JSONDecoder().decode([Fila].self, from: datos)
}
