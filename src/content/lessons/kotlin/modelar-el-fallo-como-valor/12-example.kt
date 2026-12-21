// Los tres, cada uno en su sitio, dentro de la misma funcion
fun procesarPago(p: Peticion): Salida<Recibo, ErrorPago> {
    val tarjeta = validar(p) ?: return Salida.Fallo(ErrorPago.TarjetaInvalida)
    return runCatching { pasarela.cobrar(tarjeta) }        // frontera ajena
        .fold(
            onSuccess = { Salida.Exito(it) },
            onFailure = { Salida.Fallo(ErrorPago.desde(it)) },   // traduccion
        )
}
