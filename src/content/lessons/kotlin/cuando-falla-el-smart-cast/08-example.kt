class Sesion(val token: String, val id: Long)

class Servicio(private val repo: Repo) {
    var sesion: Sesion? = null

    fun renovar() {
        val s = sesion ?: return           // 1. copia con salida temprana
        repo.renovar(s.token)
        repo.registrar(s.id)               // varios usos, una sola lectura
    }

    fun avisar() {
        sesion?.let { repo.avisar(it.id) } // 2. bloque corto con un solo efecto
    }

    fun exigir() {
        val s = requireNotNull(sesion) { "no hay sesion activa" }  // 3. invariante
        repo.renovar(s.token)
    }
}
