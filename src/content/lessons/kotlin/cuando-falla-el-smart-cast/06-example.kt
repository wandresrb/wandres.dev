fun procesar(inicial: String?, programar: (() -> Unit) -> Unit) {
    var actual: String? = inicial
    programar { actual = null }        // la captura modificadora envenena el analisis

    if (actual != null) {
        // println(actual.length)      // denegado: nadie sabe cuando corre la lambda
    }
}
