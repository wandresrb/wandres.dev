val perezoso: Lazy<Config> = lazy { cargar() }
fun necesitaConfig(c: Lazy<Config>) { if (c.isInitialized()) usar(c.value) }

val yaCalculado: Lazy<Int> = lazyOf(42)   // envoltorio trivial, sin sincronizacion
