// map y filter son transform con una politica de emision fijada
fun <T, R> Flow<T>.miMap(f: (T) -> R): Flow<R> = transform { v -> emit(f(v)) }
fun <T> Flow<T>.miFilter(p: (T) -> Boolean): Flow<T> = transform { v -> if (p(v)) emit(v) }

// transform brilla cuando la cardinalidad cambia de verdad
val palabras: Flow<String> = lineas.transform { linea ->
    linea.split(" ").forEach { palabra -> emit(palabra) }   // uno entra, muchos salen
}
