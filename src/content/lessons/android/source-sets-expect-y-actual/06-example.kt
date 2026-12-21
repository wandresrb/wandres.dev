// commonMain
expect class AlmacenSeguro {
    fun guardar(clave: String, valor: String)
    fun leer(clave: String): String?
}

expect fun identificadorDeDispositivo(): String

// androidMain
actual class AlmacenSeguro(private val ctx: Context) {
    private val prefs = EncryptedSharedPreferences.create(/* ... */)
    actual fun guardar(clave: String, valor: String) { prefs.edit().putString(clave, valor).apply() }
    actual fun leer(clave: String): String? = prefs.getString(clave, null)
}
