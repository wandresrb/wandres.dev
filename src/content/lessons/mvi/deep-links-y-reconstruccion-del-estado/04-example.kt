class DetalleViewModel(
    savedStateHandle: SavedStateHandle,
    private val repo: PedidoRepo,
    private val sesion: SesionRepo,
) : ContainerHost<DetalleState, DetalleEfecto>, ViewModel() {

    private val args: Detalle = savedStateHandle.toRoute()

    override val container = container<DetalleState, DetalleEfecto>(
        DetalleState(pedidoId = args.pedidoId)
    ) { cargar() }

    private fun cargar() = intent {
        if (!sesion.hayCuenta()) {
            postSideEffect(DetalleEfecto.PedirLogin(volverA = args))
            return@intent
        }
        reduce { state.copy(fase = Fase.Cargando) }
        val fase = when (val r = repo.obtener(args.pedidoId)) {
            is Ok -> Fase.Listo(r.valor)
            is NoExiste -> Fase.NoEncontrado
            is SinPermiso -> Fase.SinPermiso
            is Fallo -> Fase.ErrorDeRed(r.mensaje)
        }
        reduce { state.copy(fase = fase) }
    }
}
