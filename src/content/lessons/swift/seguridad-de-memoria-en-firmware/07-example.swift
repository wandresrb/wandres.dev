// El mismo descuido, otro desenlace
func recibir(_ trama: UnsafeBufferPointer<UInt8>) {
    var destino = [UInt8](repeating: 0, count: 64)
    let n = Int(trama[1])
    for i in 0..<n { destino[i] = trama[i + 2] }   // atrapa al llegar a 64
}
