@propertyWrapper
struct Recortado {
    private var valor: String = ""

    init(wrappedValue: String) { self.wrappedValue = wrappedValue }

    var wrappedValue: String {
        get { valor }
        set { valor = newValue.trimmingCharacters(in: .whitespacesAndNewlines) }
    }
}

struct Formulario {
    @Recortado var nombre = ""
    @Acotado(1...120) var edad = 18
}
