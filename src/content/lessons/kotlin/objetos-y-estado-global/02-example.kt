object Contadores {
    var peticiones = 0            // carrera de datos garantizada
    val porRuta = mutableMapOf<String, Int>()   // ademas, mapa no seguro
}

// La version defendible del mismo objeto
object ContadoresSeguros {
    private val peticiones = java.util.concurrent.atomic.AtomicLong()
    private val porRuta = java.util.concurrent.ConcurrentHashMap<String, Long>()

    fun registra(ruta: String) {
        peticiones.incrementAndGet()
        porRuta.merge(ruta, 1L, Long::plus)
    }

    fun instantanea(): Map<String, Long> = porRuta.toMap()
}
