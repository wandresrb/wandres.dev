class Temporada(val desde: Fecha, val hasta: Fecha) : ClosedRange<Fecha> {
    override val start get() = desde
    override val endInclusive get() = hasta
    infix fun solapaCon(otra: Temporada) = desde <= otra.hasta && otra.desde <= hasta
}

operator fun Fecha.rangeTo(otra: Fecha) = Temporada(this, otra)

val alta = junio..septiembre
val cruce = alta solapaCon vacaciones
