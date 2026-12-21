// Tres viajes de ida y vuelta, tres oportunidades de fallar
let nombre = try await cliente.nombre
let saldo  = try await cliente.saldo
let plan   = try await cliente.plan

// Un viaje, una unidad de consistencia, un solo fallo posible
struct Ficha: Codable, Sendable { let nombre: String; let saldo: Decimal; let plan: Plan }
distributed func ficha() -> Ficha
