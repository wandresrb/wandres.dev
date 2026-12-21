@Composable
fun Visor(estadoSuperficie: SurfaceRequest?, modifier: Modifier = Modifier) {
    estadoSuperficie?.let { peticion ->
        CameraXViewfinder(surfaceRequest = peticion, modifier = modifier)
    }
}
