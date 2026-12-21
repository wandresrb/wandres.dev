enum ErrorBus: Error {
    case sinRespuesta
    case checksum(esperado: UInt8, recibido: UInt8)
}

func leerRegistro(_ dir: UInt8) throws(ErrorBus) -> UInt8 {
    guard esperarAck() else { throw ErrorBus.sinRespuesta }
    return recibirByte()
}
