protocol Identificable {
    var id: String { get }
}

protocol Persistible: Identificable, Codable {
    static var tabla: String { get }
    func guardar() throws
}
