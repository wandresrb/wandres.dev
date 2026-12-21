val actual = ThreadLocal<Transaccion?>()

suspend fun confirmar(id: String) {
    val antes = actual.get()      // hay transaccion
    esperarConfirmacionExterna()  // punto de suspension
    val despues = actual.get()    // puede ser nulo: otro hilo, otro valor
}
