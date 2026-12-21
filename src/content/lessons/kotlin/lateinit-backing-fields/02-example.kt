class Servicio {
    lateinit var repo: Repositorio          // sin inicializador

    fun arrancar(r: Repositorio) { repo = r }

    fun usar() {
        if (::repo.isInitialized) repo.consultar()
    }
}
