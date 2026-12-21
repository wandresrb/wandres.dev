// borde de entrada: una unica conversion y una unica validacion
fun mapearFila(fila: Fila): Cuenta = Cuenta(
    id = IdCuenta(fila.getLong("id")),
    saldo = Centimos(fila.getLong("saldo_centimos")),
)

// borde de salida: se desenvuelve al serializar
fun aRespuesta(c: Cuenta): Map<String, Any> = mapOf(
    "id" to c.id.valor,
    "saldo" to c.saldo.aEuros(),
)
