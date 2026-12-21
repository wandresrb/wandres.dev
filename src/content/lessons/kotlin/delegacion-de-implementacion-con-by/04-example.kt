class ListaContadora<T>(
    private val interna: MutableList<T> = mutableListOf()
) : MutableList<T> by interna {

    var altas = 0
        private set

    override fun add(element: T): Boolean {
        altas++
        return interna.add(element)
    }
}

val lista = ListaContadora<String>()
lista.add("a")                     // altas pasa a 1
lista.addAll(listOf("b", "c"))     // altas sigue siendo 1
