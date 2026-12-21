data class AsistenteState(
    val entrada: EntradaUsuario = EntradaUsuario(),   // persistible y pequeno
    val catalogo: List<Opcion> = emptyList(),         // recargable, no se guarda
    val cargando: Boolean = true,
)
