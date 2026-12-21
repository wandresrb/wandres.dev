// En la biblioteca estandar: interface Function1<in P1, out R>

val deAnimalAPerro: (Animal) -> Perro = { Perro() }
val dePerroAAnimal: (Perro) -> Animal = deAnimalAPerro   // valido

// La direccion contraria no lo es:
// val alReves: (Animal) -> Perro = dePerroAAnimal
