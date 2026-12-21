@propertyWrapper
struct Validado {
    private var valor: String
    private let regla: (String) -> Bool

    init(wrappedValue: String, _ regla: @escaping (String) -> Bool) {
        self.valor = wrappedValue
        self.regla = regla
    }

    var wrappedValue: String {
        get { valor }
        set { valor = newValue }
    }

    var projectedValue: Resultado {
        Resultado(esValido: regla(valor), valor: valor)
    }

    struct Resultado {
        let esValido: Bool
        let valor: String
    }
}

struct Registro {
    @Validado({ $0.contains("@") }) var correo = ""
}

var r = Registro()
r.correo = "hola"
print(r.$correo.esValido)   // false
