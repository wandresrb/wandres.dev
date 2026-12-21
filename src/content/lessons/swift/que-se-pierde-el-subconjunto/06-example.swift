// La reescritura habitual: de existencial arbitrario a enumerado cerrado
enum Lectura {
    case temperatura(centesimas: Int32)
    case presion(pascales: UInt32)
    case fallo(codigo: UInt8)
}

func procesar(_ l: Lectura) -> UInt32 {
    switch l {
    case .temperatura(let c): return UInt32(bitPattern: c)
    case .presion(let p):     return p
    case .fallo:              return .max
    }
}
