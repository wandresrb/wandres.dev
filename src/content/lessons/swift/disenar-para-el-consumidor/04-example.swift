// Prohibido pero expresable: hay que documentarlo y validarlo
struct Peticion {
    var exito: Bool
    var datos: Data?      // valido solo si exito es cierto
    var error: Error?     // valido solo si exito es falso
}

// Inexpresable: el compilador cierra la puerta
enum Peticion {
    case exito(Data)
    case fallo(Error)
}
