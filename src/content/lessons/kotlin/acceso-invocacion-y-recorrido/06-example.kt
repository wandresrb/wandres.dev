class Puerto private constructor(val numero: Int) {
    companion object {
        operator fun invoke(numero: Int): Puerto {
            require(numero in 1..65535) { "puerto fuera de rango" }
            return Puerto(numero)
        }
    }
}

val p = Puerto(8080)      // parece un constructor, es Puerto.Companion.invoke
