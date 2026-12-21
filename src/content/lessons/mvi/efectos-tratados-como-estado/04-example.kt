sealed interface PerfilEfecto {
    data class Aviso(val texto: TextoUI) : PerfilEfecto
    data class IrADetalle(val id: String) : PerfilEfecto
    data object PedirPermisoCamara : PerfilEfecto
}

fun confirmar() = intent {
    val r = repo.confirmar()
    reduce { state.copy(confirmado = r.exito) }   // el hecho se queda
    if (r.exito) postSideEffect(PerfilEfecto.IrADetalle(r.id))  // la orden se va
}
