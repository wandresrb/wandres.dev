// La banda del pliegue se convierte en separacion, nunca en una fraccion inventada
@Composable
fun ContenidoConPliegue(postura: Postura, contenido: @Composable (PaddingValues) -> Unit) {
    val densidad = LocalDensity.current
    val separacion = when (postura) {
        is Postura.Mesa -> with(densidad) { postura.limites.height().toDp() }
        is Postura.Libro -> with(densidad) { postura.limites.width().toDp() }
        Postura.Plana -> 0.dp
    }
    contenido(PaddingValues(vertical = separacion / 2))
}
