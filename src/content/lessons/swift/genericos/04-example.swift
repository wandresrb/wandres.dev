struct Pila<Elemento> {
    private var items: [Elemento] = []
    mutating func apilar(_ x: Elemento) { items.append(x) }
    mutating func desapilar() -> Elemento? { items.popLast() }
    var cima: Elemento? { items.last }
}

var numeros = Pila<Int>()
numeros.apilar(1)
numeros.apilar(2)
print(numeros.desapilar())   // Optional(2)
