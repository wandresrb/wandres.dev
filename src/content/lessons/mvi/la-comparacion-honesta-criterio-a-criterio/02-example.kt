// MVVM disperso: superficie proporcional al tamano de la pantalla
class A : ViewModel() {
    val cargando = MutableStateFlow(false)
    val items = MutableStateFlow<List<Item>>(emptyList())
    fun onBuscar() {}
    fun onReintentar() {}
}

// MVVM unificado: una salida, varias entradas
class B : ViewModel() {
    val state: StateFlow<BusquedaState> = TODO()
    fun onBuscar() {}
    fun onReintentar() {}
}

// MVI: una salida y una entrada
class C : ViewModel() {
    val state: StateFlow<BusquedaState> = TODO()
    fun onIntent(intent: BusquedaIntent) {}
}
