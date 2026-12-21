let crudo = UnsafeMutableRawPointer.allocate(
    byteCount: MemoryLayout<Double>.stride * 8,
    alignment: MemoryLayout<Double>.alignment
)
let tipado = crudo.bindMemory(to: Double.self, capacity: 8)
tipado.initialize(repeating: 0, count: 8)

tipado.deinitialize(count: 8)
crudo.deallocate()   // se libera el puntero base, con la misma alineacion
