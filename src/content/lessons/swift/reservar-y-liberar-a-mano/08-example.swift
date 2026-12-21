final class Bufer<Elemento> {
    private let base: UnsafeMutablePointer<Elemento>
    private(set) var cuenta: Int
    let capacidad: Int

    init(capacidad: Int, valorInicial: Elemento) {
        self.capacidad = capacidad
        self.cuenta = capacidad
        self.base = .allocate(capacity: capacidad)
        base.initialize(repeating: valorInicial, count: capacidad)
    }

    subscript(i: Int) -> Elemento {
        get { precondition(i < cuenta); return base[i] }
        set { precondition(i < cuenta); base[i] = newValue }
    }

    var vista: UnsafeBufferPointer<Elemento> {
        UnsafeBufferPointer(start: base, count: cuenta)
    }

    deinit {
        base.deinitialize(count: cuenta)
        base.deallocate()
    }
}
