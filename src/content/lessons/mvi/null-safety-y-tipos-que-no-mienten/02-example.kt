data class PerfilState(
    val nombre: String,          // siempre hay nombre: el tipo lo garantiza
    val avatar: Avatar?,         // puede no haber: quien lo use debe tratarlo
)
