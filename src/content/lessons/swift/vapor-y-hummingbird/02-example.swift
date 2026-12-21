// Vapor: la aplicacion es un objeto grande con servicios dentro
let app = try await Application.make(.detect())
app.databases.use(.postgres(configuration: config), as: .psql)
app.migrations.add(CrearReserva())
try await app.execute()
