interface Reloj {
    fun ahora(): Instant
}

object RelojSistema : Reloj {
    override fun ahora(): Instant = Instant.now()
}

class Suscripcion(
    private val reloj: Reloj = RelojSistema,   // valor por defecto, no dependencia rigida
) {
    fun caducada(hasta: Instant): Boolean = reloj.ahora() > hasta
}
