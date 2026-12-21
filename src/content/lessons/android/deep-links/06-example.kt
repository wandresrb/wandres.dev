class MainActivity : ComponentActivity() {

    private var pendiente by mutableStateOf<Intent?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val nav = rememberNavController()
            LaunchedEffect(pendiente) {
                pendiente?.let { nav.handleDeepLink(it); pendiente = null }
            }
            Grafo(nav)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        pendiente = intent          // la instancia ya existia: hay que reenviarlo
    }
}
