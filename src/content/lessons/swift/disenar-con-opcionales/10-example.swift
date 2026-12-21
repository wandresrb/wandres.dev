// Frontera: refleja el JSON tal cual llega, con toda su incertidumbre.
struct UsuarioDTO: Decodable {
    let id: String?
    let correo: String?
}

// Núcleo: si existe una instancia, sus datos son válidos. No hay nada que comprobar.
struct Usuario {
    let id: UUID
    let correo: Correo

    init(dto: UsuarioDTO) throws {
        guard let bruto = dto.id, let id = UUID(uuidString: bruto) else {
            throw ValidacionError.idInvalido
        }
        self.id = id
        self.correo = dto.correo.map(Correo.sinVerificar) ?? .ninguno
    }
}
