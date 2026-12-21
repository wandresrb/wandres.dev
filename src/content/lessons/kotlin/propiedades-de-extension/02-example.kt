val <T> List<T>.penultimo: T
    get() = this[size - 2]

val String.primeraLetra: Char
    get() = this[0]

// Error: extension property cannot be initialized because it has no backing field
val String.contador: Int = 0
