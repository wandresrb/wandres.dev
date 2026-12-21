// Silencioso: la lista se muta en su sitio, el estado sigue siendo igual a si mismo
data class MalState(val items: MutableList<Item> = mutableListOf())
_estado.value.items.add(nuevo)          // no emite: equals no ha cambiado

// Correcto: colección de solo lectura y sustitución del objeto entero
data class BienState(val items: List<Item> = emptyList())
_estado.update { it.copy(items = it.items + nuevo) }
