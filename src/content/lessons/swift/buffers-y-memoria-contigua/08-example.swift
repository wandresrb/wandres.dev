let cuadrados = Array<Int>(unsafeUninitializedCapacity: 100) { buffer, cuenta in
    for i in 0..<100 {
        buffer.initializeElement(at: i, to: i * i)
    }
    cuenta = 100          // si mientes aqui, el array queda con basura o con fugas
}
