sealed interface PerfilIntent {
    data class CampoEditado(val campo: Campo, val valor: String) : PerfilIntent
    data class FilaTocada(val id: String) : PerfilIntent
    data object GuardadoPulsado : PerfilIntent
    data object DescartadoPulsado : PerfilIntent
}

enum class Campo { Nombre, Apellido, Correo, Telefono }
