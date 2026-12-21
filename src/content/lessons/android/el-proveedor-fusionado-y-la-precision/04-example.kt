val permisos = arrayOf(
    Manifest.permission.ACCESS_FINE_LOCATION,
    Manifest.permission.ACCESS_COARSE_LOCATION,
)

val lanzador = registerForActivityResult(
    ActivityResultContracts.RequestMultiplePermissions()
) { resultado ->
    when {
        resultado[Manifest.permission.ACCESS_FINE_LOCATION] == true -> modoPreciso()
        resultado[Manifest.permission.ACCESS_COARSE_LOCATION] == true -> modoAproximado()
        else -> sinUbicacion()
    }
}
