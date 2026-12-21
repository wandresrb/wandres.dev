override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    // mal: lectura de disco en el hilo principal antes del primer fotograma
    val ajustes = leerAjustesDeDisco()

    // bien: se declara la pantalla y el trabajo se delega
    setContent { Pantalla() }
}
