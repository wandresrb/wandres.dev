class MapaActivity : ComponentActivity() {

    private lateinit var sensores: SensorManager

    override fun onStart() {
        super.onStart()
        sensores.registerListener(oyente, brujula, SensorManager.SENSOR_DELAY_UI)
    }

    override fun onStop() {
        super.onStop()
        sensores.unregisterListener(oyente)   // gemelo exacto: sin esto, fuga garantizada
    }
}
