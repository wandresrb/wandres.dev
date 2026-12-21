val perritos: List<Perro> = listOf(Perro())
val bichos: List<Animal> = perritos          // valido: List solo produce

val mutables: MutableList<Perro> = mutableListOf(Perro())
// val otros: MutableList<Animal> = mutables // invalido: MutableList tambien consume
