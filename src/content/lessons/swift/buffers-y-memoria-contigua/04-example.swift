let xs = [1, 2, 3]
xs.withUnsafeBufferPointer { b in
    print(b[5])   // en depuracion: aborta. Con optimizacion: lee basura o algo peor
}
