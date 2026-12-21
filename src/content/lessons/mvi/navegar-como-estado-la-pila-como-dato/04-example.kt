class AppViewModel : ContainerHost<AppState, AppEfecto>, ViewModel() {

    override val container = container<AppState, AppEfecto>(AppState())

    fun abrirPedido(id: String) = intent {
        reduce { state.copy(pila = state.pila.empujar(Detalle(id))) }
    }

    fun atras() = intent {
        if (state.pila.destinos.size == 1) postSideEffect(AppEfecto.CerrarApp)
        else reduce { state.copy(pila = state.pila.sacar()) }
    }

    fun entrarConSesion(s: Sesion) = intent {
        reduce { state.copy(sesion = s, pila = state.pila.reemplazar(Inicio)) }
    }
}
