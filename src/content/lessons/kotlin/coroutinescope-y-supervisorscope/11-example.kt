// Correcto para una operacion: ambito local que espera
suspend fun sincronizar(ids: List<Id>) = supervisorScope {
    ids.forEach { id -> launch { intentar(id) } }
}

// Correcto para un componente: ambito de larga vida que se cancela a mano
class Sesion {
    private val ambito = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    fun cerrar() = ambito.cancel()
}
