// Esta función SOLO puede lanzar ErrorRed
func descargar(_ url: String) throws(ErrorRed) -> String {
    guard url.hasPrefix("https") else { throw .sinConexion }
    return "datos"
}
