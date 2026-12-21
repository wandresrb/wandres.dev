interface Caja<T> {
    fun leer(): T
}

class CajaDeTexto : Caja<String> {
    override fun leer(): String = "hola"
}
