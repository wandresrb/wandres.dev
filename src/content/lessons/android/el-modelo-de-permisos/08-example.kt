class EscanerActivity : ComponentActivity() {

    private val pedirCamara = registerForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { concedido ->
        if (concedido) abrirVisor() else ofrecerAlternativa()
    }

    private fun alPulsarEscanear() {
        val permiso = Manifest.permission.CAMERA
        when {
            tieneAcceso(this, permiso) -> abrirVisor()
            shouldShowRequestPermissionRationale(permiso) ->
                explicarYLuego { pedirCamara.launch(permiso) }
            else -> pedirCamara.launch(permiso)
        }
    }
}
