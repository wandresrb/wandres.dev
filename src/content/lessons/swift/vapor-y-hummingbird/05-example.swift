// Vapor
app.get("reservas", ":id") { req async throws -> Reserva in
    guard let id = req.parameters.get("id", as: UUID.self) else {
        throw Abort(.badRequest, reason: "id no valido")
    }
    return try await servicio.buscar(id)
}

app.post("reservas") { req async throws -> Response in
    let entrada = try req.content.decode(NuevaReserva.self)
    let creada = try await servicio.crear(entrada)
    return try await creada.encodeResponse(status: .created, for: req)
}
