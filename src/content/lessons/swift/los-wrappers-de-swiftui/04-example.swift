// Modelo mental, no la implementacion real
@propertyWrapper
struct MiState<Valor>: DynamicProperty {
    private final class Caja { var valor: Valor; init(_ v: Valor) { valor = v } }
    private let caja: Caja

    init(wrappedValue: Valor) { caja = Caja(wrappedValue) }

    var wrappedValue: Valor {
        get { caja.valor }
        nonmutating set { caja.valor = newValue }
    }

    var projectedValue: Binding<Valor> {
        Binding(get: { caja.valor }, set: { caja.valor = $0 })
    }
}
