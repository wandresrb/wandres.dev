@Composable
fun ObservadorDePantalla(owner: LifecycleOwner, onReanudar: () -> Unit) {
    val callbackFresco by rememberUpdatedState(onReanudar)
    DisposableEffect(owner) {
        val observador = LifecycleEventObserver { _, evento ->
            if (evento == Lifecycle.Event.ON_RESUME) callbackFresco()
        }
        owner.lifecycle.addObserver(observador)
        onDispose { owner.lifecycle.removeObserver(observador) }   // obligatorio
    }
}
