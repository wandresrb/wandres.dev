@propertyWrapper
struct Registrado<Valor> {
    private var valor: Valor
    private let etiqueta: String

    init(wrappedValue: Valor, _ etiqueta: String) {
        self.valor = wrappedValue
        self.etiqueta = etiqueta
    }

    var wrappedValue: Valor {
        get { valor }
        set {
            print("[\(etiqueta)] \(valor) pasa a \(newValue)")
            valor = newValue
        }
    }
}

struct Sesion {
    @Registrado("token") var token = ""
}
