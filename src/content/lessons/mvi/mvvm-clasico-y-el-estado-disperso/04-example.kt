@Composable
fun BusquedaScreen(vm: BusquedaViewModel) {
    val cargando by vm.cargando.collectAsStateWithLifecycle()
    val resultados by vm.resultados.collectAsStateWithLifecycle()
    val error by vm.error.collectAsStateWithLifecycle()
    val vacio by vm.vacio.collectAsStateWithLifecycle()

    // Aqui vive una decision de negocio disfrazada de detalle de presentacion
    when {
        cargando -> Indicador()
        error != null -> MensajeError(error!!)
        vacio -> SinResultados()
        else -> Lista(resultados)
    }
}
