datos.withUnsafeBufferPointer { b in
    procesar(b.baseAddress, Int32(b.count))    // dos argumentos otra vez, pero coherentes
}
