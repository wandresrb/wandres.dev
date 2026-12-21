class SensorViewModel(private val sensores: SensorHub) : ViewModel() {

    private val oyente = SensorListener { valor -> /* ... */ }

    init { sensores.registrar(oyente) }

    override fun onCleared() {
        sensores.quitar(oyente)   // lo que registraste a mano, lo retiras a mano
    }
}
