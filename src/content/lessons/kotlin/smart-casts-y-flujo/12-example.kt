class Servicio(private val repo: Repo) {
    var sesion: Sesion? = null      // propiedad mutable: nunca hay smart cast

    fun refrescar() {
        val s = sesion ?: return    // 1. copia local con guarda
        repo.renovar(s.token)       // s es Sesion, estable por ser val local
    }

    fun notificar() {
        sesion?.let { s ->          // 2. el receptor pasa como argumento
            repo.avisar(s.id)       //    dentro del bloque ya no es nulable
        }
    }

    fun exigir() {
        val s = requireNotNull(sesion) { "no hay sesion activa" }  // 3. con causa
        repo.renovar(s.token)
    }
}
