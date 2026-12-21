// La aplicacion consume esto; nadie fuera del modulo de diseno
// conoce el nombre del componente de la biblioteca.
@Composable
fun BotonPrimario(
    texto: String,
    alPulsar: () -> Unit,
    modifier: Modifier = Modifier,
    cargando: Boolean = false,
    habilitado: Boolean = true,
) {
    Button(onClick = alPulsar, modifier = modifier, enabled = habilitado && !cargando) {
        if (cargando) IndicadorCarga() else Text(texto)
    }
}
