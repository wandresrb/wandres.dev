// commonMain: nada aqui sabe en que sistema se ejecuta
data class Suscripcion(val id: String, val renuevaEn: Instant, val activa: Boolean)

class CalcularEstadoSuscripcion(private val reloj: Reloj) {
    operator fun invoke(s: Suscripcion): EstadoVisible = when {
        !s.activa -> EstadoVisible.Cancelada
        s.renuevaEn < reloj.ahora() -> EstadoVisible.Caducada
        s.renuevaEn - reloj.ahora() < 3.days -> EstadoVisible.PorRenovar
        else -> EstadoVisible.Vigente
    }
}
