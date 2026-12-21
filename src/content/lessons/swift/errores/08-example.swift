// try? convierte el resultado en opcional: nil si lanza
let datos = try? descargar("http://x.com")   // String? → nil si falla

// try! fuerza: si lanza, CRASHEA. Solo si es imposible que falle.
let seguro = try! descargar("https://ok.com")
