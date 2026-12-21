// Expansion conceptual
final class Carrito: Observable {
    private let registrador = ObservationRegistrar()
    private var _articulos: [String] = []

    var articulos: [String] {
        get { registrador.access(self, keyPath: \.articulos); return _articulos }
        set { registrador.withMutation(of: self, keyPath: \.articulos) { _articulos = newValue } }
    }
}
