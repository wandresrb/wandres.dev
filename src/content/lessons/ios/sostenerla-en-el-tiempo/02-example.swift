// Refinanciar en lugar de reescribir: el codigo viejo sigue ahi,
// pero deja de ser visible para el resto del sistema.
protocol PasarelaDePagos: Sendable {
    func iniciarCompra(_ id: String) async throws -> Recibo
}

// Implementacion heredada, con toda su suciedad contenida.
// Marcada, medida y con fecha de vencimiento en el backlog.
struct PasarelaHeredada: PasarelaDePagos { /* ... */ }
