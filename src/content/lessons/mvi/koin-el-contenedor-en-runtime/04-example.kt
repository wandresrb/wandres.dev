val presentacionModule = module {
    viewModel { PerfilViewModel(repositorio = get()) }
    // Version reflexiva equivalente, mas breve y menos explicita
    viewModelOf(::AjustesViewModel)

    scope<SesionCompra> {
        scoped { CarritoEnMemoria() }
        scoped<CalculadoraTotales> { CalculadoraImpl(carrito = get()) }
    }
}

class PerfilViewModel(
    private val repositorio: RepositorioPerfil,
) : ViewModel(), ContainerHost<PerfilState, PerfilEfecto> {

    override val container = container<PerfilState, PerfilEfecto>(PerfilState())

    fun cargar() = intent {
        reduce { state.copy(cargando = true) }
        val perfil = repositorio.obtener()
        reduce { state.copy(cargando = false, perfil = perfil) }
    }
}
