let compartido = FileManager.default
    .containerURL(forSecurityApplicationGroupIdentifier: "group.ejemplo.app")!
    .appending(path: "estado.json")

let coordinador = NSFileCoordinator()
var errorCoordinacion: NSError?
coordinador.coordinate(writingItemAt: compartido, options: .forReplacing, error: &errorCoordinacion) { url in
    try? datos.write(to: url, options: .atomic)
}
