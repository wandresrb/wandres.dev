open class Base {
    open val nombre: String? = "fijo"
}

class Traviesa : Base() {
    private var n = 0
    override val nombre: String?
        get() = if (n++ % 2 == 0) "a" else null   // dos lecturas, dos resultados
}

fun usar(b: Base) {
    if (b.nombre != null) {
        // println(b.nombre.length)  // error: nombre es open y podria estar sobrescrita
    }
}
