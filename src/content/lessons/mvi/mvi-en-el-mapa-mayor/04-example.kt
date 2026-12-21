// El embudo unico permite instrumentar toda la app desde un solo punto
protected fun intentInstrumentado(
    nombre: String,
    bloque: suspend SimpleSyntax<S, E>.() -> Unit,
) = intent {
    val inicio = System.nanoTime()
    trazas.registrar(nombre, state)
    runCatching { bloque() }
        .onFailure { telemetria.fallo(nombre, it) }
    telemetria.latencia(nombre, System.nanoTime() - inicio)
}
