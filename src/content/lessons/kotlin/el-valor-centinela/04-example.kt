suspend fun <T> ejemplo(): T = suspendCoroutineUninterceptedOrReturn { cont ->
    if (hayValorYa()) valorInmediato()      // camino rapido: retorna normal
    else {
        registrarCallback(cont)             // camino lento
        COROUTINE_SUSPENDED
    }
}
