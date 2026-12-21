let s: String = "hola"
let ns = s as NSString              // hacia arriba: siempre funciona
let vuelta = ns as String           // hacia abajo: aqui tambien, es un puente
let cualquiera: Any = 42
let n = cualquiera as? NSNumber     // condicional: puede fallar
