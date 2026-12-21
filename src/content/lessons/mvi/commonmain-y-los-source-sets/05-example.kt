// androidMain
actual class Almacen(private val prefs: android.content.SharedPreferences) {
    actual fun guardar(clave: String, valor: String) {
        prefs.edit().putString(clave, valor).apply()
    }
    actual fun leer(clave: String): String? = prefs.getString(clave, null)
}
