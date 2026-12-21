class Registro<T>(val elementos: List<T>) {
    companion object {
        // fun vacio(): Registro<T> = Registro(emptyList())  // error: T no existe aqui
        fun <T> vacio(): Registro<T> = Registro(emptyList()) // este T es OTRO parametro
    }
}
