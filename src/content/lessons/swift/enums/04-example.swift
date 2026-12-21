enum Planeta: Int {
    case mercurio = 1, venus, tierra, marte   // 1, 2, 3, 4 automáticos
}
print(Planeta.tierra.rawValue)     // 3
let p = Planeta(rawValue: 4)       // Planeta? (opcional: podría no existir)
