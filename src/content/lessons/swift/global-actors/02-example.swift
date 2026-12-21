@globalActor
actor ActorDatos {
    static let shared = ActorDatos()
}

@ActorDatos
final class Repositorio {
    private var filas: [Fila] = []          // aislado a ActorDatos.shared
    func insertar(_ f: Fila) { filas.append(f) }
}

@ActorDatos
func compactar(_ r: Repositorio) {
    // Sincrono: ambos viven en el mismo dominio, no hace falta await
    r.insertar(.marcaDeCompactacion)
}
