actor Inventario {
    private var existencias: [String: Int] = [:]

    // Mala frontera: el llamante compone dos turnos distintos
    func cantidad(de sku: String) -> Int { existencias[sku] ?? 0 }
    func fijar(_ n: Int, para sku: String) { existencias[sku] = n }

    // Buena frontera: la decision y la escritura viajan en el mismo turno
    func reservar(_ n: Int, de sku: String) -> Bool {
        let disponible = existencias[sku] ?? 0
        guard disponible >= n else { return false }
        existencias[sku] = disponible - n
        return true
    }
}
