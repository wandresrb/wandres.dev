open class Animal
class Perro : Animal()
class Gato : Animal()

val perros: MutableList<Perro> = mutableListOf(Perro())
// val animales: MutableList<Animal> = perros   // el compilador lo rechaza
