fun interface Comparador<T> {
    fun comparar(a: T, b: T): Int
}

val porEdad = Comparador<Animal> { a, b -> 0 }

// Lo que queremos poder hacer y la invarianza impide:
// val paraPerros: Comparador<Perro> = porEdad
