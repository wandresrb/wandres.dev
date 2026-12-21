// Java: metodo declarado con List sin parametros de tipo
val crudo: List<*> = api.obtenerLegado()

val seguro: List<String> = crudo.filterIsInstance<String>()
