open class Figura {
    open val lados: Int = 0
    open fun dibujar() = println("figura")
}

open class Poligono : Figura() {
    override val lados: Int = 3
    final override fun dibujar() = println("poligono")  // se cierra aqui
}

class Triangulo : Poligono() {
    // override fun dibujar() {}   // error: dibujar es final en Poligono
}
