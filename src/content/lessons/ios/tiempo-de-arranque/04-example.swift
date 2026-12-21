// Fase 1: solo lo que la primera pantalla necesita para dibujar.
// Fase 2: todo lo demas, despues del primer fotograma y sin bloquear.
func iniciarServiciosDiferidos() {
    Task.detached(priority: .background) {
        await Telemetria.compartida.arrancar()
        await Sincronizador.compartido.programarPrimerCiclo()
        await CacheDeImagenes.compartida.podarEntradasCaducadas()
    }
}
