// Comunica que algo falla, pero no comunica nada util sobre que
fun cargarPerfil(id: Long): Result<Perfil>

// Comunica los casos y el compilador obliga a tratarlos
sealed interface CargaPerfil {
    data class Ok(val perfil: Perfil) : CargaPerfil
    data object NoEncontrado : CargaPerfil
    data class SinPermiso(val motivo: String) : CargaPerfil
}
