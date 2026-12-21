final class Contador { var n = 0 }

let c1 = Contador()
let c2 = c1            // se copia la referencia, no la instancia
c2.n = 42
print(c1.n)            // 42  ← una sola instancia con dos nombres
print(c1 === c2)       // true
