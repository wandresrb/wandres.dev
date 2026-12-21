interface Formateador {
    fun Dinero.legible(): String     // extension dentro del tipo de contexto
}

context(fmt: Formateador)
fun resumen(total: Dinero): String =
    with(fmt) { total.legible() }    // hay que traer fmt al ambito para usarla
