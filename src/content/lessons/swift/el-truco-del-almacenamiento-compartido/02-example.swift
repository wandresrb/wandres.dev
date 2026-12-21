let millon = Array(0..<1_000_000)
let copia = millon              // no se duplica nada
print(MemoryLayout<[Int]>.size) // 8: un Array es una sola palabra
