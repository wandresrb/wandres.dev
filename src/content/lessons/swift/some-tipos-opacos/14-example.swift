func contador() -> some Collection<Int> { Array(1...100) }

let c = contador()
let total = c.reduce(0, +)   // se compila igual que si c fuese [Int]
