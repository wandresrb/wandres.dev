enum Compartido {
    static let grupo = "group.com.ejemplo.finanzas"

    static var contenedor: URL {
        FileManager.default
            .containerURL(forSecurityApplicationGroupIdentifier: grupo)!
    }

    static let ajustes = UserDefaults(suiteName: grupo)!
}
