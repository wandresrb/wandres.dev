inline fun <reified T> descripcion(): String = typeOf<T>().toString()

descripcion<List<String>>()   // incluye el argumento interno, no solo la clase
