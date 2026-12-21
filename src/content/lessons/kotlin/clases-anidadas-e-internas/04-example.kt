class Coleccion(private val datos: List<String>) {

    inner class Cursor {
        private var posicion = 0
        fun siguiente(): String? =
            if (posicion < datos.size) datos[posicion++] else null   // usa el estado externo

        fun total() = this@Coleccion.datos.size    // this cualificado
    }

    fun cursor() = Cursor()
}

val cursor = Coleccion(listOf("a", "b")).Cursor()   // construccion desde una instancia
