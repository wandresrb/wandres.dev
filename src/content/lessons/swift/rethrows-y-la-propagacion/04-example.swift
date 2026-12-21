func aplicar<T>(_ f: () throws -> T) rethrows -> T { try f() }

let a = aplicar { 42 }                 // sin `try`: la clausura no lanza
let b = try aplicar { try cobrar(10) } // con `try`: la clausura sí lanza
