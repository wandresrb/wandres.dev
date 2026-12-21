class DetalleActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { Pantalla() }        // el arbol de UI se declara una sola vez
    }

    override fun onStart() { super.onStart() }      // ya se ve, aun sin foco
    override fun onResume() { super.onResume() }    // tiene el foco de entrada
    override fun onPause() { super.onPause() }      // pierde el foco, puede seguir visible
    override fun onStop() { super.onStop() }        // deja de verse por completo
    override fun onDestroy() { super.onDestroy() }  // puede no llegar nunca
}
