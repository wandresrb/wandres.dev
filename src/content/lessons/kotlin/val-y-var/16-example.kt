const val VERSION = "2.3"        // se inlinea en cada punto de uso

class Reloj {
    val ahora: Long
        get() = System.nanoTime()   // val, pero distinto en cada lectura
}
