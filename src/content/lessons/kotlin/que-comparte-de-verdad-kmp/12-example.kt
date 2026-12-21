// commonMain: una firma perfectamente natural en Kotlin
sealed interface Resultado
data class Exito(val valor: String) : Resultado
data class Fallo(val causa: Throwable) : Resultado
