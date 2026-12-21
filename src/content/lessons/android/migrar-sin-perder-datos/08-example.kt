SharedPreferencesMigration(ctx, "ajustes_antiguos") { antiguas, actuales ->
    actuales.toMutablePreferences().apply {
        // renombrado y cambio de representacion en un solo paso
        antiguas.getString("dark_mode", null)?.let { valor ->
            this[stringPreferencesKey("tema")] = if (valor == "1") "oscuro" else "claro"
        }
        // saneamiento de un valor que hoy tiene limites
        val tam = antiguas.getInt("font_size", 16)
        this[intPreferencesKey("tamano_fuente")] = tam.coerceIn(12, 28)
    }.toPreferences()
}
