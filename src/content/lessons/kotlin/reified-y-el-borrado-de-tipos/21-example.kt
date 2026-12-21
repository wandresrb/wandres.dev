inline fun <reified T> Bundle.obtener(clave: String): T? = get(clave) as? T

inline fun <reified T : Activity> Context.abrir() =
    startActivity(Intent(this, T::class.java))
