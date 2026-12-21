class GestorDePermisos(private val prefs: SharedPreferences) {

    fun marcarPreguntado(permiso: String) =
        prefs.edit().putBoolean(clave(permiso), true).apply()

    fun yaSePregunto(permiso: String) =
        prefs.getBoolean(clave(permiso), false)

    private fun clave(permiso: String) = "preguntado_$permiso"
}
