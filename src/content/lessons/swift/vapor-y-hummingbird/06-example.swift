// Hummingbird
router.get("reservas/:id") { _, contexto async throws -> Reserva in
    let id = try contexto.parameters.require("id", as: UUID.self)
    return try await servicio.buscar(id)
}

router.post("reservas") { peticion, contexto async throws -> EditedResponse<Reserva> in
    let entrada = try await peticion.decode(as: NuevaReserva.self, context: contexto)
    return EditedResponse(status: .created, response: try await servicio.crear(entrada))
}
