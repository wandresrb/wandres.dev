class VisorActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // nada de lo que llega aqui es de fiar
        val id = intent?.getStringExtra(EXTRA_ID)
            ?.takeIf { it.matches(FORMATO_ID) }

        if (id == null || !sesion.puedeVer(id)) {
            irADestinoSeguro()
            return
        }
        setContent { Visor(id) }
    }

    private companion object { val FORMATO_ID = Regex("^[a-zA-Z0-9_-]{1,32}$") }
}
