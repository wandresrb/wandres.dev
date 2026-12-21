val soloErrores: Flow<Cotizacion> = cotizaciones.filter { it.esAnomala }
val redondeadas: Flow<Int> = cotizaciones.map { it.valor.toInt() }
