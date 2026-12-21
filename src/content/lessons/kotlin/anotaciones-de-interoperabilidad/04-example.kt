class Cliente private constructor(val host: String) {

    companion object {
        @JvmStatic
        fun local(): Cliente = Cliente("localhost")

        const val PUERTO_POR_DEFECTO = 8080
    }

    @JvmOverloads
    fun peticion(ruta: String, metodo: String = "GET", reintentos: Int = 3) { }
}
