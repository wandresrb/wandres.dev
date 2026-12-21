enum Ruta: Hashable, Codable {
    case proyecto(id: UUID)
    case tarea(id: UUID)
    case adjunto(id: UUID)
}

func pila(desde url: URL) -> [Ruta]? {
    guard url.scheme == "dios",
          let partes = URLComponents(url: url, resolvingAgainstBaseURL: false)
    else { return nil }
    // dios://proyecto/UUID/tarea/UUID  produce DOS escalones, no uno
    return Parser.rutas(de: partes.path)
}
