sealed class Nodo(val id: String) {
    class Hoja(id: String, val valor: Int) : Nodo(id)
    class Rama(id: String, val hijos: List<Nodo>) : Nodo(id)
}
