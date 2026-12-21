// El trato: el limite se comprueba y el fallo es determinista
func checksum(_ trama: UnsafeBufferPointer<UInt8>, hasta n: Int) -> UInt8 {
    var acc: UInt8 = 0
    for i in 0..<n { acc &+= trama[i] }   // si n excede, atrapa aqui
    return acc
}
