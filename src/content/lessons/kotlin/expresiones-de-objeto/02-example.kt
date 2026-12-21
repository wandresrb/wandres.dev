fun observador(prefijo: String): Oyente = object : Oyente, Cerrable {
    private var recibidos = 0

    override fun alRecibir(evento: Evento) {
        recibidos++
        println("$prefijo $recibidos ${evento.nombre}")
    }

    override fun cerrar() = println("$prefijo cerrado tras $recibidos")
}
