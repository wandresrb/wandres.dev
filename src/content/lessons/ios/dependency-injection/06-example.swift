struct ServicioFalso: ServicioFeed {
    func publicaciones() async throws -> [Publicacion] {
        [Publicacion(id: 1, title: "Test", body: "…")]   // datos fijos
    }
}

// en el test:
let feed = Feed(servicio: ServicioFalso())
await feed.cargar()
// ahora compruebas el resultado, sin depender de internet
