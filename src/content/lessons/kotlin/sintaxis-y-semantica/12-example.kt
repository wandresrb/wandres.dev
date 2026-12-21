context(fmt: Formateador)
val Pedido.totalLegible: String
    get() = fmt.moneda(total)
