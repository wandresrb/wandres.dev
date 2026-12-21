// Abandono clasico: la vista se cierra pero la suscripcion sobrevive
final class Modelo {
    private var tareas: [Task<Void, Never>] = []

    func observar(_ fuente: Fuente) {
        // Nadie cancela nunca: cada visita a la pantalla añade una tarea viva
        tareas.append(Task { for await v in fuente.eventos { procesar(v) } })
    }

    deinit { tareas.forEach { $0.cancel() } }   // solo se ejecuta si el modelo muere
}
