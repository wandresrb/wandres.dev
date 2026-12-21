class MiAplicacion : Application() {

    // Perezoso: el coste se paga en el primer uso real, no en el arranque
    val analitica by lazy { Analitica.crear(this) }

    override fun onCreate() {
        super.onCreate()
        // Solo lo imprescindible para pintar la primera pantalla
        Temas.aplicarModoGuardado(this)

        // El resto viaja fuera del hilo principal y despues del primer fotograma
        ProcessLifecycleOwner.get().lifecycleScope.launch(Dispatchers.IO) {
            Registro.iniciar(this@MiAplicacion)
            Sincronizador.programarPeriodica(this@MiAplicacion)
        }
    }
}
