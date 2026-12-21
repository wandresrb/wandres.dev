// sentencia: no produce valor, pero igualmente debe cubrir la jerarquia
fun registrar(p: Pago) {
    when (p) {
        is Pago.Tarjeta -> log.info("tarjeta")
        is Pago.Transferencia -> log.info("transferencia")
        Pago.Efectivo -> log.info("efectivo")
    }
}
