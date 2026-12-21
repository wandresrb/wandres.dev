func leerConfiguracion(desde ruta: String) throws -> [String: String] {
    let manejador = try FileHandle(forReadingFrom: URL(filePath: ruta))
    defer { try? manejador.close() }        // se cierra pase lo que pase

    guard let datos = try manejador.readToEnd() else {
        throw ConfigError.vacio                // aqui tambien cierra
    }
    return try parsear(datos)                  // y aqui, incluso si parsear lanza
}
