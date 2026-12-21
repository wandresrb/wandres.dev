public struct Formato: Sendable, Hashable {
    public let bruto: String
    public init(_ bruto: String) { self.bruto = bruto }

    public static let json = Formato("json")
    public static let binario = Formato("binario")
    // anadir un caso nuevo aqui es una version menor, no una mayor
}
