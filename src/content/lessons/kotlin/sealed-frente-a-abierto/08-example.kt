// dentro del modulo: cerrado, exhaustivo, con toda la logica
internal sealed interface RespuestaCruda {
    data class Ok(val cuerpo: String) : RespuestaCruda
    data class Redirigida(val destino: String) : RespuestaCruda
    data class Fallida(val codigo: Int) : RespuestaCruda
}

// hacia fuera: una API que no ata al consumidor a la lista de casos
fun <T> RespuestaCruda.plegar(
    onOk: (String) -> T,
    onError: (Int) -> T,
): T = when (this) {
    is RespuestaCruda.Ok -> onOk(cuerpo)
    is RespuestaCruda.Redirigida -> onOk("")
    is RespuestaCruda.Fallida -> onError(codigo)
}
