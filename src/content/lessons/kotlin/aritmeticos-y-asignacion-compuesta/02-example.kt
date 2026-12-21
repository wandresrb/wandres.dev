class Cesta(private val items: MutableList<String> = mutableListOf()) {
    operator fun plus(item: String): Cesta = Cesta((items + item).toMutableList())
    operator fun plusAssign(item: String) { items += item }
}
