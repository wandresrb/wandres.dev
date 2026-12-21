func par() -> some Equatable { 42 }

let a = par()
let b = par()
print(a == b)   // compila: el compilador sabe que ambos son Int
