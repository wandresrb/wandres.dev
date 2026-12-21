SharedPreferencesMigration(
    context = ctx,
    sharedPreferencesName = "ajustes_antiguos",
    keysToMigrate = setOf("tema", "notificaciones", "tamano_fuente"),
)
