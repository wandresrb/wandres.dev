struct Pagina<Elemento> {
    let elementos: [Elemento]
    let siguiente: String?
}

extension Pagina: Equatable where Elemento: Equatable {}
extension Pagina: Hashable where Elemento: Hashable {}
extension Pagina: Decodable where Elemento: Decodable {}
extension Pagina: Encodable where Elemento: Encodable {}
extension Pagina: Sendable where Elemento: Sendable {}

extension Pagina: CustomStringConvertible where Elemento: CustomStringConvertible {
    var description: String {
        elementos.map(\.description).joined(separator: ", ")
    }
}
