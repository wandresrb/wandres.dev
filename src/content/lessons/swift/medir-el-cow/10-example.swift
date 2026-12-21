@inline(never)
func sumidero<T>(_ x: T) {
    withExtendedLifetime(x) { }
}

func medir(_ iteraciones: Int) {
    var b = Bufer(Array(repeating: 0, count: 4_096))
    for _ in 0..<iteraciones {
        var copia = b            // retain
        copia.append(1)          // aqui deberia duplicar
        sumidero(copia)
        sumidero(b)
        b = Bufer(Array(repeating: 0, count: 4_096))
    }
}
