@propertyWrapper
struct Acotado {
    private var valor: Int
    private let rango: ClosedRange<Int>
    private(set) var seRecorto = false

    init(wrappedValue: Int, _ rango: ClosedRange<Int>) {
        self.rango = rango
        self.valor = min(max(wrappedValue, rango.lowerBound), rango.upperBound)
    }

    var wrappedValue: Int {
        get { valor }
        set {
            seRecorto = !rango.contains(newValue)
            valor = min(max(newValue, rango.lowerBound), rango.upperBound)
        }
    }

    var projectedValue: Bool { seRecorto }
}

struct Ajustes {
    @Acotado(0...10) var volumen = 5
}

var a = Ajustes()
a.volumen = 99
print(a.volumen)     // 10   -> wrappedValue
print(a.$volumen)    // true -> projectedValue
