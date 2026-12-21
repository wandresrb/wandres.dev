enum class EstadoPermiso { CONCEDIDO, PEDIBLE, EXPLICABLE, BLOQUEADO }

fun estadoDe(activity: Activity, permiso: String, yaSePregunto: Boolean) = when {
    ContextCompat.checkSelfPermission(activity, permiso) ==
        PackageManager.PERMISSION_GRANTED -> EstadoPermiso.CONCEDIDO
    ActivityCompat.shouldShowRequestPermissionRationale(activity, permiso) ->
        EstadoPermiso.EXPLICABLE
    yaSePregunto -> EstadoPermiso.BLOQUEADO
    else -> EstadoPermiso.PEDIBLE
}
