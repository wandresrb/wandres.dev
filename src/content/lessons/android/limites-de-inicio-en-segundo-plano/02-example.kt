// Correcto: el usuario acaba de pulsar, estamos en primer plano
fun alPulsarDescargar() {
    ContextCompat.startForegroundService(
        contexto, Intent(contexto, DescargaService::class.java),
    )
}

// Incorrecto: desde un receptor sin privilegio esto lanza excepcion
class ReceptorDeRed : BroadcastReceiver() {
    override fun onReceive(contexto: Context, intent: Intent) {
        // Sustituir por trabajo declarado con condicion de red
        WorkManager.getInstance(contexto).enqueue(
            OneTimeWorkRequestBuilder<SincronizarWorker>()
                .setConstraints(
                    Constraints.Builder()
                        .setRequiredNetworkType(NetworkType.CONNECTED)
                        .build(),
                )
                .build(),
        )
    }
}
