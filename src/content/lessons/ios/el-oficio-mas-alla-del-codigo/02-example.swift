// Optimista: la interfaz refleja la intencion al instante y el
// sistema reconcilia despues. El fallo se revierte y se explica.
@MainActor
func alternarCompletada(_ tarea: Tarea) async {
    let previo = tarea.completada
    tarea.completada.toggle()                 // efecto inmediato
    do {
        try await repositorio.guardar(tarea)  // se encola, no bloquea
    } catch {
        tarea.completada = previo             // reversion visible
        aviso = .noSePudoGuardar
    }
}
