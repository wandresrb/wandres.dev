func doblar(_ n: Int) -> Int { n * 2 }

let f: (Int) -> Int = doblar
let g: (Int) -> Int = { n in n * 2 }

let cadena: [(Int) -> Int] = [doblar, g, { $0 + 1 }]
let resultado = cadena.reduce(3) { valor, paso in paso(valor) }
