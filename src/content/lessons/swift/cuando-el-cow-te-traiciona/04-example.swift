final class Modelo { var items: [Int] = Array(0..<100_000) }
let m = Modelo()

for i in 0..<m.items.count {
    let actual = m.items         // copia el struct, refcount 2
    m.items[i] = actual[i] * 2   // escribe con el buffer compartido: duplica
}
