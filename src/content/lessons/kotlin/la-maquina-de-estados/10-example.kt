suspend fun ejemplo(n: Int): Int {
    val temporal = n * 2          // muere antes de la espera: sigue en la pila
    val leido = leer(temporal)    // punto de suspension
    val posterior = leido + 1     // nace despues: sigue en la pila
    val otro = leer(posterior)    // punto de suspension
    return leido + otro           // leido cruza dos esperas: sera un campo
}
