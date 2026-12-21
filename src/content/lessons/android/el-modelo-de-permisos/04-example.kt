fun tieneAcceso(contexto: Context, permiso: String): Boolean =
    ContextCompat.checkSelfPermission(contexto, permiso) ==
        PackageManager.PERMISSION_GRANTED
