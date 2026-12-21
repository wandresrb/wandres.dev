// Biblioteca estándar, simplificado
@frozen
public enum Optional<Wrapped> {
    case none
    case some(Wrapped)
}

extension Optional: ExpressibleByNilLiteral {
    public init(nilLiteral: ()) { self = .none }
}
