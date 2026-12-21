@usableFromInline
internal struct Estado {
    @usableFromInline var contador: Int
    @usableFromInline init(contador: Int) { self.contador = contador }
}

@inlinable
public func avanzar(_ n: Int) -> Int {
    var e = Estado(contador: n)     // legal: Estado es usableFromInline
    e.contador += 1
    return e.contador
}
