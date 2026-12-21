func articulos() -> AsyncThrowingStream<[Articulo], Error> {
    AsyncThrowingStream { continuacion in
        Task {
            // 1. Lo que ya teniamos: instantaneo, quiza rancio.
            if let guardados = try? await almacen.leerArticulos(), !guardados.isEmpty {
                continuacion.yield(guardados)
            }
            // 2. Lo que dice el servidor: revalida y corrige.
            do {
                let frescos = try await cliente.enviar(.articulos(pagina: 1)).map(Articulo.init)
                try await almacen.guardar(frescos)
                continuacion.yield(frescos)
                continuacion.finish()
            } catch {
                continuacion.finish(throwing: error)   // ya mostramos algo util
            }
        }
    }
}
