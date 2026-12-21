@propertyWrapper
struct Acotado<Valor: Comparable> {
    private var valor: Valor
    private let rango: ClosedRange<Valor>

    init(wrappedValue: Valor, _ rango: ClosedRange<Valor>) {
        self.rango = rango
        self.valor = min(max(wrappedValue, rango.lowerBound), rango.upperBound)
    }

    var wrappedValue: Valor {
        get { valor }
        set { valor = min(max(newValue, rango.lowerBound), rango.upperBound) }
    }
}
