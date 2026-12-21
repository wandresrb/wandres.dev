fun conAlias(v: Any?) {
    val copia = v
    if (copia is String) {
        println(v.length)      // v tambien queda estrechado: son el mismo valor
    }
}
