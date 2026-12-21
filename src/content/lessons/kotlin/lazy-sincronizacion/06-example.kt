val a: Config by lazy { cargar() }                                   // SYNCHRONIZED
val b: Config by lazy(LazyThreadSafetyMode.PUBLICATION) { cargar() }
val c: Config by lazy(LazyThreadSafetyMode.NONE) { cargar() }
