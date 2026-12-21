var cabecera: UInt32 = 0xDEADBEEF
withUnsafeBytes(of: &cabecera) { bytes in
    print(Array(bytes))                       // los cuatro bytes en el orden de la maquina
    let comoEnteros = bytes.bindMemory(to: UInt16.self)
    print(comoEnteros.count)                  // 2
}
