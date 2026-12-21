context(fmt: Formateador)
val Pedido.totalLegible: String get() = fmt.moneda(total)   // correcto

// context(fmt: Formateador)
// val Pedido.cacheado: String by lazy { fmt.moneda(total) } // no compila
