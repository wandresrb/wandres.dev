// Diseno antiguo. De donde sale cada uno de estos tres nombres.
context(Repositorio, Cache)
fun sincronizar(id: String) {
    val local = leer(id)      // de Cache, salvo que Repositorio tambien lo tenga
    val remoto = buscar(id)   // de Repositorio, hoy
    guardar(remoto)           // y manana, cuando Cache anada guardar, cambia
}
