final class Pantalla {
    private var tarea: Task<Void, Never>?

    func cargar() {
        tarea = Task { [weak self] in            // desprendida del ambito
            let datos = await Red.pedir()
            guard let self else { return }       // la pantalla pudo cerrarse
            await self.mostrar(datos)
        }
    }

    deinit { tarea?.cancel() }
}
