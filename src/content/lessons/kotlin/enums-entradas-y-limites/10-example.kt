// antiguo: nueva copia del array en cada llamada
val todas: Array<Prioridad> = Prioridad.values()

// moderno: lista inmutable cacheada, cero asignaciones por acceso
val entradas: List<Prioridad> = Prioridad.entries
val altas = Prioridad.entries.filter { it >= Prioridad.MEDIA }

// en código genérico con reified
inline fun <reified E : Enum<E>> nombres(): List<String> =
    enumEntries<E>().map { it.name }
