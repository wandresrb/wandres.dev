operator fun java.time.LocalDate.component1(): Int = year
operator fun java.time.LocalDate.component2(): Int = monthValue
operator fun java.time.LocalDate.component3(): Int = dayOfMonth

val (anio, mes, dia) = java.time.LocalDate.now()
