open class Origen {
    open val etiqueta: String? = "constante"
}

class Alternante : Origen() {
    private var n = 0
    override val etiqueta: String?
        get() = if (n++ % 2 == 0) "impar" else null
}

fun usar(o: Origen) {
    if (o.etiqueta != null) {
        // println(o.etiqueta.length)   // denegado, y con toda la razon
    }
}
