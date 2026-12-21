// commonMain: superficie publica pensada para cruzar la frontera
class SuscripcionFacade(private val repo: RepositorioSuscripcion) {
    fun observar(alCambiar: (EstadoVisible) -> Unit): Cancelable = repo.flujo.suscribir(alCambiar)
    suspend fun renovar(): ResultadoSimple = repo.renovar().aResultadoSimple()
}
