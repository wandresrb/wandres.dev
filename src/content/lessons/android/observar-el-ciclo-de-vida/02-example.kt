class ControlDeCamara(propietario: LifecycleOwner) : DefaultLifecycleObserver {

    init { propietario.lifecycle.addObserver(this) }

    override fun onStart(propietario: LifecycleOwner) { abrirCamara() }
    override fun onStop(propietario: LifecycleOwner) { cerrarCamara() }
}
