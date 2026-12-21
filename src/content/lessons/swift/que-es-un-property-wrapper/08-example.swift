// Lo que escribes
struct Ajustes {
    @Acotado(0...10) var volumen = 5
}

// Lo que existe realmente tras la transformación
struct Ajustes {
    private var _volumen = Acotado(wrappedValue: 5, 0...10)
    var volumen: Int {
        get { _volumen.wrappedValue }
        set { _volumen.wrappedValue = newValue }
    }
}
