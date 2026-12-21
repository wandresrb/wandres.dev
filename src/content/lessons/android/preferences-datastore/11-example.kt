val ajustes: Flow<Ajustes> = context.ajustes.data
    .catch { e ->
        if (e is IOException) emit(emptyPreferences())   // arrancamos con valores por defecto
        else throw e                                     // un fallo de programacion no se traga
    }
    .map { prefs -> Ajustes.desde(prefs) }
