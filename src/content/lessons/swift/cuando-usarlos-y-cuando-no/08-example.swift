// Frontera publica: contrato negociable, versionado, autenticado
app.post("v1/reservas") { peticion in
    let dto = try peticion.content.decode(ReservaDTO.self)
    let sala = try SalaDeJuego.resolve(id: .nombre(dto.sala), using: sistema)
    return try await sala.entrar(dto.jugador)   // frontera interna: tipo compartido
}
