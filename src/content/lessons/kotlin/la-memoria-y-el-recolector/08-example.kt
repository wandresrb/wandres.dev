import kotlin.concurrent.AtomicInt
import kotlin.concurrent.Volatile
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

class Registro {
    private val procesados = AtomicInt(0)
    @Volatile var ultimo: String? = null     // visibilidad, no atomicidad
    private val mutex = Mutex()
    private val pendientes = mutableListOf<String>()

    fun registrar(id: String) {
        procesados.incrementAndGet()
        ultimo = id
    }

    suspend fun encolar(id: String) = mutex.withLock { pendientes += id }
}

suspend fun procesar(ids: List<String>, r: Registro) = withContext(Dispatchers.Default) {
    ids.map { async { r.encolar(it); r.registrar(it) } }.awaitAll()
}
