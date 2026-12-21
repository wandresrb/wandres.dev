class PerfilContainer : ContainerHost<PerfilState, PerfilEfecto> {

    // El contenedor decide QUE implementacion usa y COMO se construye
    private val repositorio = RepositorioHttp(
        cliente = OkHttpClient(),
        base = "https://api.example.com",
    )

    override val container = scope.container<PerfilState, PerfilEfecto>(PerfilState())

    fun cargar() = intent {
        reduce { state.copy(cargando = true) }
        val perfil = repositorio.obtener()
        reduce { state.copy(cargando = false, perfil = perfil) }
    }
}
