xs.withUnsafeBufferPointer { b in
    let cola = b[1...]
    print(cola.startIndex)      // 1, no 0
    print(cola[1])              // correcto
    // print(cola[0])           // fuera de rango: el indice cero pertenece al padre
}
