class ReceptorActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        atender(intent)
        setContent { Pantalla() }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        atender(intent)   // la app ya estaba viva: nadie lo hace por ti
    }

    private fun atender(intent: Intent) = when (intent.action) {
        Intent.ACTION_SEND -> importarUno(IntentCompat.getParcelableExtra(
            intent, Intent.EXTRA_STREAM, Uri::class.java))
        Intent.ACTION_SEND_MULTIPLE -> importarVarios(IntentCompat
            .getParcelableArrayListExtra(intent, Intent.EXTRA_STREAM, Uri::class.java))
        else -> Unit
    }
}
