@MainActor
final class EstadoObservado<T: AnyObject>: ObservableObject {
    @Published private(set) var valor: T
    private var cancelable: Cancelable?

    init(inicial: T, flujo: (@escaping (T) -> Void) -> Cancelable) {
        self.valor = inicial
        self.cancelable = flujo { [weak self] nuevo in
            Task { @MainActor in self?.valor = nuevo }
        }
    }

    deinit { cancelable?.cancelar() }
}
