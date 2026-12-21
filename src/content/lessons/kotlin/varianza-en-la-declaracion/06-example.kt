// En la biblioteca estandar: interface Comparable<in T>

val comparadorGeneral: Comparator<Animal> = Comparator { _, _ -> 0 }
val paraPerros: Comparator<Perro> = comparadorGeneral   // valido gracias a in

fun ordenar(perros: List<Perro>, criterio: Comparator<in Perro>) =
    perros.sortedWith(criterio)
