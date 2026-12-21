// A) Una devolución de llamada por gesto: firma explícita, crece con la pantalla
@Composable
fun AjustesScreen(
    estado: AjustesState,
    onGuardar: () -> Unit,
    onNombreCambiado: (String) -> Unit,
    onAvisosAlternados: (Boolean) -> Unit,
)

// B) Una sola puerta de entrada tipada: firma estable, acopla al vocabulario del feature
@Composable
fun AjustesScreen(estado: AjustesState, onIntent: (AjustesIntent) -> Unit)
