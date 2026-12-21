func fabricar() -> (() -> Int, () -> Void) {
  var n = 0                       // promocionada a caja en el heap
  let leer = { n }
  let incrementar = { n += 1 }
  return (leer, incrementar)      // el marco de pila muere, la caja no
}

let (leer, incrementar) = fabricar()
incrementar()
incrementar()
print(leer())   // 2
