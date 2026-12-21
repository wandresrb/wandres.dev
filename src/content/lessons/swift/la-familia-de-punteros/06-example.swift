var valor: UInt32 = 0x01020304

withUnsafeBytes(of: &valor) { bytes in
    // bytes es UnsafeRawBufferPointer, una coleccion de UInt8
    print(bytes.count)                          // 4
    print(bytes.load(as: UInt32.self))          // 16909060, requiere alineacion
    print(bytes.loadUnaligned(fromByteOffset: 1, as: UInt16.self))
}
