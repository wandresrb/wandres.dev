var paquete: [UInt8] = [0x01, 0x02, 0x03, 0x04, 0x05, 0x06]

paquete.withUnsafeBytes { bytes in
    let a = bytes.load(as: UInt16.self)                        // desplazamiento 0: alineado
    // let b = bytes.load(fromByteOffset: 1, as: UInt16.self)  // impar: viola la alineacion
    let c = bytes.loadUnaligned(fromByteOffset: 1, as: UInt16.self)   // correcto
    print(a, c)
}
