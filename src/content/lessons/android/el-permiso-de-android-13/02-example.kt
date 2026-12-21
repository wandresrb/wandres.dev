@Composable
fun ActivadorDeAvisos(alConceder: () -> Unit) {
    val contexto = LocalContext.current
    val lanzador = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission(),
    ) { concedido ->
        registrarResultadoDePermiso(concedido)
        if (concedido) alConceder() else ofrecerAlternativa()
    }

    Button(onClick = {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            alConceder()
        } else {
            lanzador.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }) { Text("Avisarme cuando llegue") }
}
