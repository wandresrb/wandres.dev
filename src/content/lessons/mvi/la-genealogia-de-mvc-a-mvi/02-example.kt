class PerfilActivity : Activity() {
    private var nombre: String = ""
    private var cargando: Boolean = false

    override fun onCreate(estado: Bundle?) {
        super.onCreate(estado)
        setContentView(R.layout.perfil)
        cargando = true
        Thread {
            val perfil = ApiCliente.pedirPerfil()   // red en la misma clase
            runOnUiThread {
                nombre = perfil.nombre              // estado en un campo de la Activity
                cargando = false
                findViewById<TextView>(R.id.nombre).text = nombre
            }
        }.start()
    }
}
