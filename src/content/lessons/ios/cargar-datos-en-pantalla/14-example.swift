.task {
    guard case .inicial = estado else { return }
    await cargar()
}
