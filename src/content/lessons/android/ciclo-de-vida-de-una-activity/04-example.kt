class ReproductorConCiclo(propietario: LifecycleOwner) : DefaultLifecycleObserver {

    init { propietario.lifecycle.addObserver(this) }   // se pone al dia al registrarse

    override fun onStart(propietario: LifecycleOwner) = reanudar()
    override fun onStop(propietario: LifecycleOwner) = pausar()
}

// consultar el estado en cualquier momento, sin depender de haber visto el evento
val puedeMostrar = lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)
