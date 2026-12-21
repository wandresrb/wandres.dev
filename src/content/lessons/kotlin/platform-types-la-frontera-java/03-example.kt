val r = Registro()

val a = r.buscar("k")            // tipo de plataforma: el compilador no opina
val b: String = r.buscar("k")    // yo afirmo que no es nulo
val c: String? = r.buscar("k")   // yo asumo que puede serlo
