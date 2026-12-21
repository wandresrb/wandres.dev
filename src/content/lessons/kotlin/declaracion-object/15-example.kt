object Registro {
    @JvmStatic
    fun log(mensaje: String) { /* ... */ }

    @JvmField
    val nombre: String = "raiz"

    private fun readResolve(): Any = Registro   // defensa ante deserializacion
}
