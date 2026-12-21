// Clase generada por el compilador para perfilCompleto
class PerfilEstado(completion: Continuation<Any?>) : ContinuationImpl(completion) {
    var label: Int = 0          // por donde va la ejecucion
    var resultado: Any? = null  // lo que devolvio la ultima espera
    var id: String? = null      // locales que sobreviven a una espera
    var usuario: Usuario? = null

    override fun invokeSuspend(res: Any?): Any? {
        resultado = res
        return perfilCompleto(null, this)   // reentra en el mismo metodo
    }
}
