enum Tema: String, CaseIterable {
    case claro, oscuro, sistema
}
for tema in Tema.allCases {
    print(tema.rawValue)   // claro, oscuro, sistema
}
