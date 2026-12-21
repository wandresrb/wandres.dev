func registrar(_ objeto: Identificable & Codable) { }

func mostrar(_ dato: some Equatable & CustomStringConvertible) { }

typealias Entidad = Identificable & Codable & Hashable
