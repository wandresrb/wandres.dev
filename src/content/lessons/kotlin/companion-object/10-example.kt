class Peticion private constructor(val url: String) {
    companion object {
        const val ESQUEMA = "https"

        @JvmField
        val VACIA = Peticion("")

        @JvmStatic
        fun de(url: String): Peticion = Peticion(url)
    }
}
