let r = Result { try cobrar(100) }        // efecto  →  dato
let recibo = try r.get()                  // dato    →  efecto
