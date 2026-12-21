sealed interface Retirada {
    data class Ok(val saldoRestante: Dinero) : Retirada
    data class SaldoInsuficiente(val disponible: Dinero) : Retirada
    data object CuentaBloqueada : Retirada
    data class LimiteDiarioSuperado(val limite: Dinero) : Retirada
}

fun retirar(cuenta: Id, importe: Dinero): Retirada = // ...

when (val r = retirar(cuenta, importe)) {
    is Retirada.Ok -> mostrarSaldo(r.saldoRestante)
    is Retirada.SaldoInsuficiente -> ofrecerRecarga(r.disponible)
    Retirada.CuentaBloqueada -> abrirSoporte()
    is Retirada.LimiteDiarioSuperado -> explicarLimite(r.limite)
}
