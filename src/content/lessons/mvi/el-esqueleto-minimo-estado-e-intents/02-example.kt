class CarritoViewModel(
    private val repo: CarritoRepo,
) : ViewModel() {

    private val _estado = MutableStateFlow(CarritoState())
    val estado: StateFlow<CarritoState> = _estado.asStateFlow()
}
