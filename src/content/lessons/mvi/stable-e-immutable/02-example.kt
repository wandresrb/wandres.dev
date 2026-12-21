// Promesa fuerte: nada cambia nunca.
@Immutable
data class Tema(val primario: Long, val secundario: Long, val oscuro: Boolean)

// Promesa debil: cambia, pero avisa a la composicion.
@Stable
class EstadoScroll {
    var desplazamiento by mutableStateOf(0f)
        private set

    fun mover(delta: Float) { desplazamiento += delta }
}
