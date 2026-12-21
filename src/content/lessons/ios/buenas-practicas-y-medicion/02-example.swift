enum Clase: String, Codable, CaseIterable {
    case transaccional, relacional, promocional

    var topeSemanal: Int? {
        switch self {
        case .transaccional: nil          // sin tope, se autolimita
        case .relacional: 21
        case .promocional: 1
        }
    }

    var nivel: UNNotificationInterruptionLevel {
        switch self {
        case .transaccional: .timeSensitive
        case .relacional: .active
        case .promocional: .passive
        }
    }
}
