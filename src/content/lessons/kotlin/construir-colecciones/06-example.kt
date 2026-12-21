val filas = buildList<Fila> {
    add(cabecera)
    if (incluirTotales) add(totales)
    datos.forEach { add(it.aFila()) }
}

val indice = buildMap<String, Int>(datos.size) {
    datos.forEachIndexed { i, d -> put(d.clave, i) }
}
