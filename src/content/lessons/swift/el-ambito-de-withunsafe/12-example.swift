var xs = [1, 2, 3]
xs.withUnsafeBufferPointer { b in
    xs.append(4)          // puede reubicar: b queda colgando
    print(b[0])           // indefinido
}
