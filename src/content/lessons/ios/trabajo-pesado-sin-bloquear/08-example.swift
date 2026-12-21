@MainActor
func aplicar(_ cambios: [Cambio]) async {
    for (i, cambio) in cambios.enumerated() {
        modelo.aplicar(cambio)
        if i.isMultiple(of: 200) {
            await Task.yield()            // deja pasar un fotograma
            if Task.isCancelled { return }
        }
    }
}
