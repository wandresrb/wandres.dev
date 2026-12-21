let crudo = UnsafeMutableRawPointer.allocate(byteCount: 32, alignment: 8)

// 1. bindMemory: ESTABLECE la ligadura de la region a un tipo
let enteros = crudo.bindMemory(to: Int64.self, capacity: 4)
enteros.initialize(repeating: 0, count: 4)

// 2. withMemoryRebound: cambia la ligadura TEMPORALMENTE, dentro del bloque
enteros.withMemoryRebound(to: UInt64.self, capacity: 4) { sinSigno in
    sinSigno[0] = .max
}

// 3. assumingMemoryBound: NO cambia nada, solo AFIRMA que ya estaba ligada
let otra = UnsafeRawPointer(crudo).assumingMemoryBound(to: Int64.self)
print(otra[0])

enteros.deinitialize(count: 4)
crudo.deallocate()
