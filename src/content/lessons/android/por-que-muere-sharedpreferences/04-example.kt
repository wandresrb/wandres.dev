// aparentemente asincrono
prefs.edit().putString("ultimo_filtro", filtro).apply()

// lo que ocurre despues, fuera de tu codigo:
// al pausar la actividad el sistema espera a que la cola se vacie
// y esa espera ocurre en el hilo principal
