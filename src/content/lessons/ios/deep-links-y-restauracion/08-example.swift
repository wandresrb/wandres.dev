@State private var path = NavigationPath()

var guardable: Data? {
    guard let representable = path.codable else { return nil }
    return try? JSONEncoder().encode(representable)
}

func restaurar(desde datos: Data) {
    guard let rep = try? JSONDecoder()
        .decode(NavigationPath.CodableRepresentation.self, from: datos)
    else { return }
    path = NavigationPath(rep)
}
