sealed interface Intencion {
    data object Incrementar : Intencion
    data object PedirDato : Intencion
    data class DatoRecibido(val texto: String) : Intencion
    data class Fallo(val causa: String) : Intencion
}

data class Estado(
    val cuenta: Int = 0,
    val cargando: Boolean = false,
    val hecho: String? = null,
    val error: String? = null,
)

fun reducir(estado: Estado, intencion: Intencion): Estado = when (intencion) {
    is Intencion.Incrementar -> estado.copy(cuenta = estado.cuenta + 1)
    is Intencion.PedirDato -> estado.copy(cargando = true, error = null)
    is Intencion.DatoRecibido -> estado.copy(cargando = false, hecho = intencion.texto)
    is Intencion.Fallo -> estado.copy(cargando = false, error = intencion.causa)
}
