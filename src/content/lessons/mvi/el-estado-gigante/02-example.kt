// Sintoma tipico: un objeto que describe cuatro cosas distintas a la vez
data class PerfilState(
    val cargando: Boolean = false,
    val error: String? = null,
    val nombre: String = "",
    val avatarUrl: String? = null,
    val seguidores: Int = 0,
    val publicaciones: List<Post> = emptyList(),
    val cargandoMas: Boolean = false,
    val hayMasPaginas: Boolean = true,
    val filtroActivo: Filtro = Filtro.Todas,
    val textoBusqueda: String = "",
    // ... y treinta mas
)
