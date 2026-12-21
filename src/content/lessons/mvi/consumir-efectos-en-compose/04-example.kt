// Consumo correcto y minimo con un helper reutilizable
@Composable
fun <T> ObservarEfectos(
    flujo: Flow<T>,
    minimo: Lifecycle.State = Lifecycle.State.STARTED,
    onEfecto: suspend (T) -> Unit,
) {
    val duenio = LocalLifecycleOwner.current
    LaunchedEffect(flujo, duenio, minimo) {
        duenio.lifecycle.repeatOnLifecycle(minimo) {
            flujo.collect { onEfecto(it) }
        }
    }
}
