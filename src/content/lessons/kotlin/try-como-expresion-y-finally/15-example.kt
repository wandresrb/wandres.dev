fun transferir(importe: Dinero, destino: Cuenta) {
    require(importe.esPositivo()) { "el importe debe ser positivo" }   // culpa del invocador
    check(estaAbierta) { "la sesion no esta abierta" }                 // culpa del estado
    val saldo = cache[destino.id] ?: error("cuenta sin cachear")       // invariante rota
}
