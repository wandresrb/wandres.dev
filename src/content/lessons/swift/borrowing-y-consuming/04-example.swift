struct Lote {
    private(set) var elementos: [Int] = []

    // Estilo constructor: al consumir self no hay dos duenos del bufer,
    // de modo que la mutacion no dispara copia al escribir.
    consuming func agregando(_ x: Int) -> Lote {
        var copia = self
        copia.elementos.append(x)
        return copia
    }
}
