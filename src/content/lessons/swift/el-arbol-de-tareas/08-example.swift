@MainActor
func refrescar() async {
    async let a = calcular()      // hereda prioridad, contexto y locales
    _ = await a
}
