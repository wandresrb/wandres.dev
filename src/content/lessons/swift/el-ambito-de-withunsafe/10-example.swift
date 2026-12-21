// TODAS estas lineas compilan y TODAS son incorrectas
let fugado = nombres.withUnsafeBufferPointer { $0 }
let base   = nombres.withUnsafeBufferPointer { $0.baseAddress }
var guardado: UnsafePointer<Int>?
withUnsafePointer(to: &x) { guardado = $0 }
