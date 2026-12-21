func reconciliar(tareas: [Tarea]) async {
    let centro = UNUserNotificationCenter.current()
    let deseadas = Dictionary(
        uniqueKeysWithValues: tareas
            .filter { !$0.completada && $0.vence > .now }
            .map { ("tarea-\($0.id)", $0) }
    )
    let actuales = await centro.pendingNotificationRequests()
        .filter { $0.identifier.hasPrefix("tarea-") }

    let sobran = actuales.map(\.identifier).filter { deseadas[$0] == nil }
    centro.removePendingNotificationRequests(withIdentifiers: sobran)

    let vivos = Set(actuales.map(\.identifier))
    for (id, tarea) in deseadas where !vivos.contains(id) {
        try? await centro.add(peticion(para: tarea, id: id))
    }
}
