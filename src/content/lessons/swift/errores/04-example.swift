func descargar(_ url: String) throws -> String {
    guard url.hasPrefix("https") else {
        throw ErrorRed.sinConexion
    }
    return "datos de \(url)"
}
