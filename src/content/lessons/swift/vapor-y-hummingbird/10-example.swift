final class Reserva: Model, @unchecked Sendable {
    static let schema = "reservas"
    @ID(key: .id) var id: UUID?
    @Field(key: "plazas") var plazas: Int
    @Parent(key: "sala_id") var sala: Sala
}

let proximas = try await Reserva.query(on: db)
    .filter(\.$inicio > .now)
    .with(\.$sala)
    .sort(\.$inicio)
    .limit(50)
    .all()
