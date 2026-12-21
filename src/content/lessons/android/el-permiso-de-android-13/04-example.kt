enum class EstadoPermiso { CONCEDIDO, SIN_PREGUNTAR, RECHAZADO_UNA_VEZ, BLOQUEADO }

fun estadoDelPermiso(actividad: Activity, yaSePregunto: Boolean): EstadoPermiso {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return EstadoPermiso.CONCEDIDO
    val concedido = ContextCompat.checkSelfPermission(
        actividad, Manifest.permission.POST_NOTIFICATIONS,
    ) == PackageManager.PERMISSION_GRANTED

    return when {
        concedido -> EstadoPermiso.CONCEDIDO
        ActivityCompat.shouldShowRequestPermissionRationale(
            actividad, Manifest.permission.POST_NOTIFICATIONS,
        ) -> EstadoPermiso.RECHAZADO_UNA_VEZ
        yaSePregunto -> EstadoPermiso.BLOQUEADO
        else -> EstadoPermiso.SIN_PREGUNTAR
    }
}
