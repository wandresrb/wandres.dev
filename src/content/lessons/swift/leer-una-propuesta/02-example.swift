// SE-0296 introdujo async y await. Su motivacion no empezaba
// con sintaxis, sino con esto: la piramide de retrollamadas.
func cargarPerfil(id: ID, completion: @escaping (Result<Perfil, Error>) -> Void) {
    api.usuario(id) { r1 in
        switch r1 {
        case .failure(let e): completion(.failure(e))
        case .success(let u):
            api.avatar(u.avatarID) { r2 in
                // el manejo de errores se repite en cada nivel
            }
        }
    }
}

// La solucion propuesta se justifica sola frente al bloque anterior
func cargarPerfil(id: ID) async throws -> Perfil {
    let usuario = try await api.usuario(id)
    let avatar = try await api.avatar(usuario.avatarID)
    return Perfil(usuario: usuario, avatar: avatar)
}
