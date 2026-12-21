let cerrado = 1...5        // 1, 2, 3, 4, 5
let semiabierto = 0..<5    // 0, 1, 2, 3, 4

let letras = ["a", "b", "c", "d"]
for i in 0..<letras.count { print(letras[i]) }   // nunca se pasa del final
