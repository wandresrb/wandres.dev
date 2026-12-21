enum class Filtro { Todas, Pendientes, Hechas }   // constantes, misma forma

sealed interface Resultado {                       // tipos, formas distintas
    data class Exito(val datos: List<Tarea>) : Resultado
    data class Fallo(val causa: Throwable, val reintentable: Boolean) : Resultado
}
