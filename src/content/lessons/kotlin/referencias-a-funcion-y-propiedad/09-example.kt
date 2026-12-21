class Presentador(private val vista: Vista) {
    fun alRecibir(dato: Dato) { vista.pintar(dato) }

    fun conectar(fuente: Fuente) {
        fuente.suscribir(this::alRecibir)   // vinculada explicita
        fuente.suscribir(::alRecibir)       // vinculada implicita, lo mismo
    }
}
