val nombres: List<String> = entradas.mapNotNull { it.nombreONulo }   // una sola lista
val soloTextos: List<String> = valores.filterIsInstance<String>()    // filtra y tipa
