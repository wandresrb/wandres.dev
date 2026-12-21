fun perfilCompleto(id: String?, cont: Continuation<Any?>): Any? {
    val estado = if (cont is PerfilEstado) cont else PerfilEstado(cont)
    when (estado.label) {
        0 -> {
            estado.id = id
            estado.label = 1                       // marca donde volver
            val r = cargarUsuario(id!!, estado)
            if (r == COROUTINE_SUSPENDED) return COROUTINE_SUSPENDED
            estado.resultado = r
        }
        1 -> { /* se llega aqui al reanudar tras la primera espera */ }
        2 -> { /* se llega aqui al reanudar tras la segunda espera */ }
    }
    // ... fragmentos siguientes con la misma estructura
    return Perfil(estado.usuario!!, estado.resultado as Avatar)
}
