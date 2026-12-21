suspend fun registrarApertura() {
    context.ajustes.edit { prefs ->
        val previo = prefs[Claves.APERTURAS] ?: 0
        prefs[Claves.APERTURAS] = previo + 1          // atomico frente a otras escrituras
        prefs[Claves.ULTIMA] = System.currentTimeMillis()
    }
}
