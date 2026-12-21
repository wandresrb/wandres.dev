class Caja<out T>(val contenido: T)          // valido: el parametro es del constructor
class Par<out A, out B>(val primero: A, val segundo: B)

val cajaDePerro: Caja<Perro> = Caja(Perro())
val cajaDeAnimal: Caja<Animal> = cajaDePerro
