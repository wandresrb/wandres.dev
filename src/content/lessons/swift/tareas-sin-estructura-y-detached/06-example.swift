Task.detached(priority: .background) {
    await indexador.reconstruirIndice()     // no hereda MainActor ni prioridad
}
