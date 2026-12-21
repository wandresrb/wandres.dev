struct Ajustes {
    @Acotado(0...10) var volumen = 5
}

// Sintetizado: init(volumen: Int = 5), porque Acotado tiene init(wrappedValue:)
let normal = Ajustes(volumen: 3)
