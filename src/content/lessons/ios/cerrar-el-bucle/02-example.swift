struct GrupoDeFallo {
    let personasAfectadas: Int
    let usuariosActivos: Int
    let criticidadDelRecorrido: Int   // de 1 a 5, acordada con producto
    let recuperabilidad: Int          // 1 sin perdida, 5 perdida de datos
    let factorDeTendencia: Double     // 1.0 estable, mayor si crece
    let costeEstimado: Double         // en jornadas

    var prioridad: Double {
        let alcance = Double(personasAfectadas) / Double(usuariosActivos)
        let gravedad = Double(criticidadDelRecorrido * recuperabilidad)
        return alcance * gravedad * factorDeTendencia / max(costeEstimado, 0.5)
    }
}
