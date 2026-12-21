fun recorrer(entradas: List<String?>) {
    var actual: String? = entradas.firstOrNull()
    if (actual != null) {
        for (e in entradas) {
            // println(actual.length)  // denegado: la asignacion de abajo cierra el ciclo
            actual = e
        }
    }
}
