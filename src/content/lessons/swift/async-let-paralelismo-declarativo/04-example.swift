async let a = api.perfil()
async let b = api.ajustes()
let (perfil, ajustes) = try await (a, b)   // un unico punto de reunion
