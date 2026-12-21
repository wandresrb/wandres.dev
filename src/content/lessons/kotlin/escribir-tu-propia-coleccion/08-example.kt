class Repetida<E>(private val elemento: E, override val size: Int) : AbstractList<E>() {
    override fun get(index: Int): E {
        if (index !in 0 until size) throw IndexOutOfBoundsException("$index")
        return elemento
    }
}

class Invertida<E>(private val origen: List<E>) : AbstractList<E>() {
    override val size: Int get() = origen.size
    override fun get(index: Int): E = origen[origen.size - 1 - index]
}
