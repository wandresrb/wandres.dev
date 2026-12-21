fun <T> volcarOrdenado(origen: Iterable<T>, destino: MutableList<String>)
    where T : CharSequence,
          T : Comparable<T> {
    origen.sorted().forEach { destino.add(it.toString()) }
}

class IndicePorClave<K, V>(private val extraer: (V) -> K)
    where K : Comparable<K>,
          V : Any
