private val pedirUbicacion = registerForActivityResult(
    ActivityResultContracts.RequestMultiplePermissions(),
) { resultado ->
    when {
        resultado[Manifest.permission.ACCESS_FINE_LOCATION] == true -> usarExacta()
        resultado[Manifest.permission.ACCESS_COARSE_LOCATION] == true -> usarAproximada()
        else -> ofrecerBusquedaManual()
    }
}

pedirUbicacion.launch(
    arrayOf(
        Manifest.permission.ACCESS_FINE_LOCATION,
        Manifest.permission.ACCESS_COARSE_LOCATION,
    ),
)
