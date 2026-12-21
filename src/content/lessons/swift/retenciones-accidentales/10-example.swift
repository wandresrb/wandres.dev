// Antes: el objeto se suscribe a si mismo y guarda el closure
final class Modelo {
    private var alCambiar: (() -> Void)?
    func observar(_ f: @escaping () -> Void) { alCambiar = f }
}

// Despues: quien quiere saber, pregunta o consume una secuencia
final class Modelo {
    private(set) var estado: Estado = .inicial
    func cambios() -> AsyncStream<Estado> { /* ... */ }
}
