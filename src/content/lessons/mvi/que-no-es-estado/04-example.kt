class PagoViewModel(
    private val repo: PagoRepo,
) : ContainerHost<PagoState, PagoEfecto>, ViewModel() {

    override val container = container<PagoState, PagoEfecto>(PagoState())

    fun cobrar() = intent {
        reduce { state.copy(procesando = true) }
        when (val r = repo.cobrar(state.total)) {
            is Ok -> {
                reduce { state.copy(procesando = false) }
                postSideEffect(PagoEfecto.IrAlRecibo(r.id))
            }
            is Fallo -> {
                reduce { state.copy(procesando = false, tarjetaInvalida = true) }
                postSideEffect(PagoEfecto.VibrarError)
            }
        }
    }
}
