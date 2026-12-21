// val lista = mutableListOf()      // error: no hay información suficiente
val lista = mutableListOf<String>() // fija el parámetro explícitamente

val cosas = listOf(null, null)      // List<Nothing?>: casi seguro un error
