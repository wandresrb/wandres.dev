enum Tema: String, CaseIterable {
    case claro = "light", oscuro = "dark", sistema = "system"
}

Tema.allCases.count                                  // 3
Tema.allCases.map(\.rawValue)                        // ["light", "dark", "system"]
