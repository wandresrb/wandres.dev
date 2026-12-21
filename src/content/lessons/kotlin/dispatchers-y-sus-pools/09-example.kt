// Un cliente de base de datos con diez conexiones no gana nada
// con mas de diez hilos esperando sobre el
private val dispatcherBd = Dispatchers.IO.limitedParallelism(10)

suspend fun buscarUsuario(id: Long): Usuario = withContext(dispatcherBd) {
    conexion.prepareStatement("select ...").use { /* llamada bloqueante */ }
}
