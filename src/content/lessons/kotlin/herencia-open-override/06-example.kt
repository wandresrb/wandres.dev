open class ListaContadora : ArrayList<String>() {
    var añadidos = 0
        private set

    override fun add(element: String): Boolean {
        añadidos++
        return super.add(element)
    }

    override fun addAll(elements: Collection<String>): Boolean {
        añadidos += elements.size
        return super.addAll(elements)   // si addAll llama a add, se cuenta dos veces
    }
}
