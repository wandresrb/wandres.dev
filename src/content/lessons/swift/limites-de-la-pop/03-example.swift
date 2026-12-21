// Version 2. La dependencia es una funcion, y el doble es otra funcion.
struct ServicioUsuario {
    var cargar: (String) async throws -> Usuario
}

extension ServicioUsuario {
    static let real = ServicioUsuario { id in try await red.get(id) }
    static let prueba = ServicioUsuario { _ in Usuario.ejemplo }
}
