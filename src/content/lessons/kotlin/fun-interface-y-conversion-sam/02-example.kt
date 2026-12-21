fun interface Validador {
    fun valida(entrada: String): Boolean

    fun y(otro: Validador) = Validador { valida(it) && otro.valida(it) }

    companion object {
        val NoVacio = Validador { it.isNotBlank() }
    }
}

val correo = Validador { it.contains("@") }
val fuerte = Validador.NoVacio.y(correo)
