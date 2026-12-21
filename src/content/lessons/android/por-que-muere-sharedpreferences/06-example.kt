// bomba de relojeria clasica
prefs.registerOnSharedPreferenceChangeListener { _, clave ->
    if (clave == "tema") recargarTema()
}   // nadie retiene el objeto: puede dejar de funcionar en cualquier momento
