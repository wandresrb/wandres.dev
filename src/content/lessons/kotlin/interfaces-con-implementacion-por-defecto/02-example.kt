interface Auditor {
    val origen: String                        // abstracta: declara un getter

    fun registrar(evento: String)             // abstracta: sin cuerpo

    fun registrarConSello(evento: String) {   // con implementación
        registrar(sello() + " " + evento)
    }

    private fun sello(): String = "[" + origen + "]"   // auxiliar, no visible fuera
}
