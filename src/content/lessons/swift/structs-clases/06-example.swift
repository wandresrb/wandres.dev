struct Contador {
    var valor = 0
    mutating func incrementar() { valor += 1 }
}
var c = Contador()
c.incrementar()   // solo funciona si 'c' es var
