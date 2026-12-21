// En la biblioteca, sin atributos
public func maximo(_ a: Int, _ b: Int) -> Int { a > b ? a : b }

// En el cliente
let m = maximo(3, 4)   // llamada real a la biblioteca, aunque el resultado sea trivial
