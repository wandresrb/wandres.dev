interface Sumidero<in T> {
    fun aceptar(valor: T)
    fun aceptarTodos(valores: List<T>)
    fun descartar(): Nothing = throw UnsupportedOperationException()
    // fun ultimo(): T           // prohibido: T en posicion de salida
}

val deAnimales: Sumidero<Animal> = TODO()
val dePerros: Sumidero<Perro> = deAnimales   // valido gracias a in
