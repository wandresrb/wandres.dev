class Pantalla(private val datos: ByteArray) {          // varios megabytes
    fun arranca() {
        BusGlobal.registra(object : Oyente {            // captura this de Pantalla
            override fun alRecibir(e: Evento) = pinta(e)
        })
    }

    private fun pinta(e: Evento) { /* usa datos */ }
}
