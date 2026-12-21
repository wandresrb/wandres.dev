var registro: Int = 0 {
    willSet { print("pasará a valer \(newValue)") }
    didSet  { print("valía \(oldValue)") }
}

func tresPasos(_ n: inout Int) { n += 1; n += 1; n += 1 }

tresPasos(&registro)
// pasará a valer 3
// valía 0
