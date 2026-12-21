interface Fuente<out T> {
    fun siguiente(): T
    val ultimo: T
    fun tresPrimeros(): List<T>
    // fun aceptar(valor: T)      // prohibido: T en posicion de entrada
    // var actual: T              // prohibido: un var tambien escribe
}

open class Animal
class Perro : Animal()

val perros: Fuente<Perro> = TODO()
val animales: Fuente<Animal> = perros    // valido gracias a out
