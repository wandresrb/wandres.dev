// androidMain
class AlmacenPreferencias(private val prefs: SharedPreferences) : AlmacenDeClaves {
    override suspend fun guardar(clave: String, valor: String) { /* ... */ }
    override suspend fun leer(clave: String): String? = prefs.getString(clave, null)
}
