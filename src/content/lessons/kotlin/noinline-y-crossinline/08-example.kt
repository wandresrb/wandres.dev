inline fun cargar(
    datos: List<Registro>,
    noinline alTerminar: (() -> Unit)? = null
) {
    datos.forEach { procesar(it) }
    alTerminar?.invoke()      // requiere que exista un objeto que comparar con nulo
}
